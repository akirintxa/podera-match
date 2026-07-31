const db = require('../config/db');

exports.getProfile = async (req, res) => {
  try {
    const candidateId = req.params.candidateId;
    
    const [profile] = await db.query(
      `SELECT cp.*, u.email FROM candidate_profiles cp JOIN users u ON cp.user_id = u.id WHERE cp.id = ?`,
      [candidateId]
    );
    if (profile.length === 0) return res.status(404).json({ success: false, message: 'Perfil no encontrado' });

    const [skills] = await db.query(`
      SELECT cs.*, s.name, s.category 
      FROM candidate_skills cs 
      JOIN skills s ON cs.skill_id = s.id 
      WHERE cs.candidate_profile_id = ?
      ORDER BY cs.is_podera_verified DESC, s.name ASC
    `, [candidateId]);

    const [education] = await db.query(`
      SELECT * FROM candidate_education 
      WHERE candidate_profile_id = ? 
      ORDER BY year_completed DESC, id DESC
    `, [candidateId]);

    const [experience] = await db.query(`
      SELECT * FROM candidate_experience 
      WHERE candidate_profile_id = ? 
      ORDER BY id DESC
    `, [candidateId]);

    return res.status(200).json({ 
      success: true, 
      profile: profile[0], 
      skills, 
      education, 
      experience 
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const candidateId = req.params.candidateId;
    const { first_name, last_name, phone, location, postal_code, email, bio, headline, hobbies } = req.body;

    await db.query(
      `UPDATE candidate_profiles SET first_name=?, last_name=?, phone=?, location=?, postal_code=?, bio=?, headline=?, hobbies=? WHERE id=?`,
      [first_name, last_name, phone || null, location, postal_code || null, bio || null, headline || null, hobbies || null, candidateId]
    );

    if (email) {
      const [cp] = await db.query(`SELECT user_id FROM candidate_profiles WHERE id=?`, [candidateId]);
      if (cp.length > 0) {
        await db.query(`UPDATE users SET email=? WHERE id=?`, [email, cp[0].user_id]);
      }
    }

    return res.status(200).json({ success: true, message: 'Perfil actualizado' });
  } catch (error) {
    console.error('Error updating profile:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.addEducation = async (req, res) => {
  try {
    const candidateId = req.params.candidateId;
    const { degree_type, title, institution, year_completed } = req.body;

    const [result] = await db.query(
      `INSERT INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES (?, ?, ?, ?, ?)`,
      [candidateId, degree_type || 'Curso', title, institution, year_completed || null]
    );

    return res.status(201).json({ success: true, message: 'Estudio agregado', id: result.insertId });
  } catch (error) {
    console.error('Error adding education:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.deleteEducation = async (req, res) => {
  try {
    const { candidateId, educationId } = req.params;
    await db.query(`DELETE FROM candidate_education WHERE id = ? AND candidate_profile_id = ?`, [educationId, candidateId]);
    return res.status(200).json({ success: true, message: 'Estudio eliminado' });
  } catch (error) {
    console.error('Error deleting education:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.addExperience = async (req, res) => {
  try {
    const candidateId = req.params.candidateId;
    const { title, company, period, description } = req.body;

    const [result] = await db.query(
      `INSERT INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES (?, ?, ?, ?, ?)`,
      [candidateId, title, company, period || '', description || null]
    );

    return res.status(201).json({ success: true, message: 'Experiencia agregada', id: result.insertId });
  } catch (error) {
    console.error('Error adding experience:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.deleteExperience = async (req, res) => {
  try {
    const { candidateId, experienceId } = req.params;
    await db.query(`DELETE FROM candidate_experience WHERE id = ? AND candidate_profile_id = ?`, [experienceId, candidateId]);
    return res.status(200).json({ success: true, message: 'Experiencia eliminada' });
  } catch (error) {
    console.error('Error deleting experience:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.toggleSkill = async (req, res) => {
  try {
    const candidateId = req.params.candidateId;
    const { skillId } = req.body;

    const [existing] = await db.query(`SELECT id, is_podera_verified FROM candidate_skills WHERE candidate_profile_id = ? AND skill_id = ?`, [candidateId, skillId]);
    
    if (existing.length > 0) {
      // Don't remove if verified
      if (existing[0].is_podera_verified) {
        return res.status(400).json({ success: false, message: 'No puedes eliminar una habilidad verificada por PoderaGroup' });
      }
      await db.query(`DELETE FROM candidate_skills WHERE id = ?`, [existing[0].id]);
      return res.status(200).json({ success: true, action: 'removed', message: 'Habilidad eliminada' });
    } else {
      await db.query(`INSERT INTO candidate_skills (candidate_profile_id, skill_id) VALUES (?, ?)`, [candidateId, skillId]);
      return res.status(200).json({ success: true, action: 'added', message: 'Habilidad agregada' });
    }
  } catch (error) {
    console.error('Error toggling skill:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.applyToJob = async (req, res) => {
  try {
    const candidateId = req.params.candidateId;
    const { jobId } = req.params;

    // Check if already applied
    const [existing] = await db.query(`SELECT id FROM applications WHERE job_id = ? AND candidate_profile_id = ?`, [jobId, candidateId]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Ya te has postulado a esta vacante' });
    }

    // Calculate match score
    const [matchResult] = await db.query(`
      SELECT 
        COALESCE(SUM(
          CASE 
            WHEN cs.is_podera_verified = TRUE THEN js.importance_weight * 1.5 
            WHEN cs.skill_id IS NOT NULL THEN js.importance_weight * 1.0 
            ELSE 0 
          END
        ), 0) AS match_score
      FROM job_skills js
      LEFT JOIN candidate_skills cs ON js.skill_id = cs.skill_id AND cs.candidate_profile_id = ?
      WHERE js.job_id = ?
    `, [candidateId, jobId]);

    const score = matchResult[0]?.match_score || 0;

    await db.query(
      `INSERT INTO applications (job_id, candidate_profile_id, match_score, status) VALUES (?, ?, ?, 'pending')`,
      [jobId, candidateId, score]
    );

    return res.status(201).json({ success: true, message: 'Postulación enviada exitosamente', match_score: score });
  } catch (error) {
    console.error('Error applying to job:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.getApplications = async (req, res) => {
  try {
    const candidateId = req.params.candidateId;

    const [applications] = await db.query(`
      SELECT 
        a.id AS application_id, 
        a.status, 
        a.applied_at, 
        a.match_score,
        j.id AS job_id, 
        j.title, 
        j.description,
        j.location, 
        j.employment_type,
        CASE WHEN j.show_salary = TRUE THEN j.salary_min ELSE NULL END AS salary_min,
        CASE WHEN j.show_salary = TRUE THEN j.salary_max ELSE NULL END AS salary_max,
        j.show_salary,
        j.status AS job_status,
        cp.company_name,
        (SELECT COUNT(*) FROM job_skills WHERE job_id = j.id) AS total_job_skills,
        (SELECT COUNT(DISTINCT js.skill_id) 
         FROM job_skills js 
         INNER JOIN candidate_skills cs ON js.skill_id = cs.skill_id 
         WHERE js.job_id = j.id AND cs.candidate_profile_id = a.candidate_profile_id
        ) AS matched_skills,
        (SELECT GROUP_CONCAT(DISTINCT s.name SEPARATOR ', ') 
         FROM job_skills js 
         JOIN skills s ON js.skill_id = s.id 
         WHERE js.job_id = j.id
        ) AS required_skills_list
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      JOIN company_profiles cp ON j.company_profile_id = cp.id
      WHERE a.candidate_profile_id = ?
      ORDER BY a.applied_at DESC
    `, [candidateId]);

    return res.status(200).json({ success: true, data: applications });
  } catch (error) {
    console.error('Error fetching applications:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
