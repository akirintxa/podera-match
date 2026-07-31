const db = require('../config/db');

/**
 * Validar token/código de certificado PoderaGroup y asignar habilidades al candidato
 * POST /api/certificates/verify
 */
exports.verifyCertificate = async (req, res) => {
  const { candidateProfileId, certificateCode } = req.body;

  if (!candidateProfileId || !certificateCode) {
    return res.status(400).json({ 
      success: false, 
      message: 'Faltan parámetros requeridos: candidateProfileId y certificateCode.' 
    });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Verificar existencia y estado del certificado
    const [certRows] = await connection.execute(
      `SELECT c.id, c.course_id, c.is_claimed, cr.title AS course_title 
       FROM certificates c
       INNER JOIN courses cr ON c.course_id = cr.id
       WHERE c.unique_code = ? FOR UPDATE`,
      [certificateCode.trim()]
    );

    if (certRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Código de certificado PoderaGroup no encontrado o inválido.' });
    }

    const cert = certRows[0];
    if (cert.is_claimed) {
      await connection.rollback();
      return res.status(409).json({ success: false, message: 'Este certificado ya ha sido reclamado previamente por otro candidato.' });
    }

    // 2. Obtener las habilidades asociadas al curso
    const [skillRows] = await connection.execute(
      `SELECT cs.skill_id, s.name AS skill_name 
       FROM course_skills cs
       INNER JOIN skills s ON cs.skill_id = s.id
       WHERE cs.course_id = ?`,
      [cert.course_id]
    );

    if (skillRows.length === 0) {
      await connection.rollback();
      return res.status(422).json({ success: false, message: 'El curso no tiene habilidades asociadas registradas.' });
    }

    // 3. Asignar/Actualizar habilidades del candidato con sello is_podera_verified = true
    const assignedSkills = [];
    for (const skill of skillRows) {
      await connection.execute(
        `INSERT INTO candidate_skills 
         (candidate_profile_id, skill_id, is_podera_verified, certificate_id, verified_at)
         VALUES (?, ?, TRUE, ?, CURRENT_TIMESTAMP)
         ON DUPLICATE KEY UPDATE 
           is_podera_verified = TRUE, 
           certificate_id = VALUES(certificate_id),
           verified_at = CURRENT_TIMESTAMP`,
        [candidateProfileId, skill.skill_id, cert.id]
      );
      assignedSkills.push(skill.skill_name);
    }

    // 4. Marcar certificado como utilizado por el candidato
    await connection.execute(
      `UPDATE certificates 
       SET is_claimed = TRUE, assigned_candidate_id = ? 
       WHERE id = ?`,
      [candidateProfileId, cert.id]
    );

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: '¡Certificado PoderaGroup validado exitosamente! Habilidades oficiales asignadas a tu perfil.',
      data: {
        certificateCode,
        courseTitle: cert.course_title,
        verifiedSkills: assignedSkills
      }
    });

  } catch (error) {
    await connection.rollback();
    console.error('Error al verificar certificado:', error);
    return res.status(500).json({ success: false, message: 'Error interno del servidor al procesar la validación.' });
  } finally {
    connection.release();
  }
};
