const db = require('../config/db');

/**
 * Búsqueda de Empleos / Candidatos con Matching Ponderado por PoderaGroup
 * GET /api/jobs/search
 * Query params: location (string), skills (string - IDs separadas por coma), poderaOnly (boolean)
 */
exports.searchJobs = async (req, res) => {
  try {
    const { query, q, location, skills, poderaOnly, employmentType, employment_type, candidateId } = req.query;
    const rawSearch = (query || q || '').trim();
    const rawLocation = (location || '').trim();
    const typeFilter = employmentType || employment_type;

    let joinParams = [];
    let whereParams = [];
    let whereClauses = ["j.status = 'active'"];

    // 1. Búsqueda por término (Puesto, Descripción, Empresa o Habilidades)
    if (rawSearch) {
      const terms = rawSearch.split(/[,+]+/).map(t => t.trim()).filter(Boolean);
      if (terms.length > 0) {
        const termClauses = terms.map(() => `(j.title LIKE ? OR j.description LIKE ? OR cp.company_name LIKE ? OR s.name LIKE ?)`);
        whereClauses.push(`(${termClauses.join(' OR ')})`);
        terms.forEach(term => {
          const pattern = `%${term}%`;
          whereParams.push(pattern, pattern, pattern, pattern);
        });
      }
    }

    // 2. Búsqueda por Ubicación (Flexible: Madrid, España, Caracas, Remoto/Remote, Híbrido/Hybrid)
    if (rawLocation) {
      let locTerm = rawLocation.toLowerCase();
      if (locTerm.includes('remot')) {
        whereClauses.push("(LOWER(j.location) LIKE '%remote%' OR LOWER(j.location) LIKE '%remoto%')");
      } else if (locTerm.includes('hibrid') || locTerm.includes('híbrid')) {
        whereClauses.push("(LOWER(j.location) LIKE '%hybrid%' OR LOWER(j.location) LIKE '%hibrido%' OR LOWER(j.location) LIKE '%híbrido%')");
      } else {
        whereClauses.push("LOWER(j.location) LIKE ?");
        whereParams.push(`%${locTerm}%`);
      }
    }

    // 3. Filtro por Tipo de Empleo (Full-time, Part-time, Remote, Hybrid, Freelance)
    if (typeFilter && typeFilter !== 'all') {
      const typeLower = typeFilter.toLowerCase().trim();
      if (typeLower.includes('remot')) {
        whereClauses.push("(LOWER(j.employment_type) LIKE '%remote%' OR LOWER(j.employment_type) LIKE '%remoto%' OR LOWER(j.location) LIKE '%remote%' OR LOWER(j.location) LIKE '%remoto%')");
      } else if (typeLower.includes('full')) {
        whereClauses.push("LOWER(j.employment_type) LIKE '%full%'");
      } else if (typeLower.includes('part')) {
        whereClauses.push("LOWER(j.employment_type) LIKE '%part%'");
      } else if (typeLower.includes('hibrid') || typeLower.includes('híbrid')) {
        whereClauses.push("(LOWER(j.employment_type) LIKE '%hybrid%' OR LOWER(j.employment_type) LIKE '%hibrido%' OR LOWER(j.location) LIKE '%hybrid%' OR LOWER(j.location) LIKE '%hibrido%')");
      } else {
        whereClauses.push("LOWER(j.employment_type) LIKE ?");
        whereParams.push(`%${typeLower}%`);
      }
    }

    // 4. IDs de habilidades específicas
    if (skills) {
      const skillIds = skills.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
      if (skillIds.length > 0) {
        whereClauses.push(`js.skill_id IN (${skillIds.map(() => '?').join(',')})`);
        whereParams.push(...skillIds);
      }
    }

    // Consulta SQL con cálculo de coincidencia y bonificación por verificación PoderaGroup
    let sql = `
      SELECT 
        j.id AS job_id,
        j.title,
        j.description,
        j.employment_type,
        j.location,
        CASE WHEN j.show_salary = TRUE THEN j.salary_min ELSE NULL END AS salary_min,
        CASE WHEN j.show_salary = TRUE THEN j.salary_max ELSE NULL END AS salary_max,
        j.show_salary,
        j.created_at,
        cp.company_name,
        COUNT(DISTINCT js.skill_id) AS total_required_skills,
        GROUP_CONCAT(DISTINCT s.name ORDER BY s.name ASC SEPARATOR ', ') AS required_skills_list
    `;

    if (candidateId) {
      sql += `,
        COUNT(DISTINCT cs.skill_id) AS matched_skills_count,
        SUM(CASE WHEN cs.is_podera_verified = TRUE THEN 1 ELSE 0 END) AS podera_verified_matches,
        COALESCE(SUM(
          CASE 
            WHEN cs.is_podera_verified = TRUE THEN js.importance_weight * 1.5 
            WHEN cs.skill_id IS NOT NULL THEN js.importance_weight * 1.0 
            ELSE 0 
          END
        ), 0) AS weighted_match_score
      `;
    }

    sql += `
      FROM jobs j
      INNER JOIN company_profiles cp ON j.company_profile_id = cp.id
      LEFT JOIN job_skills js ON j.id = js.job_id
      LEFT JOIN skills s ON js.skill_id = s.id
    `;

    if (candidateId) {
      sql += `
        LEFT JOIN candidate_skills cs 
          ON js.skill_id = cs.skill_id 
          AND cs.candidate_profile_id = ?
      `;
      joinParams.push(candidateId);
    }

    sql += ` WHERE ` + whereClauses.join(" AND ");
    sql += ` GROUP BY j.id, cp.company_name`;

    if (poderaOnly === 'true' && candidateId) {
      sql += ` HAVING podera_verified_matches > 0`;
    }

    if (candidateId) {
      sql += ` ORDER BY weighted_match_score DESC, podera_verified_matches DESC, j.created_at DESC`;
    } else {
      sql += ` ORDER BY j.created_at DESC`;
    }

    const queryParams = [...joinParams, ...whereParams];
    const [rows] = await db.query(sql, queryParams);

    return res.status(200).json({
      success: true,
      count: rows.length,
      filters: { query: rawSearch, location: rawLocation, poderaOnly: poderaOnly === 'true' },
      data: rows
    });

  } catch (error) {
    console.error('Error en búsqueda de empleos:', error);
    return res.status(500).json({ success: false, message: 'Error interno en la búsqueda de vacantes.' });
  }
};

/**
 * Búsqueda y Jerarquización de Candidatos para Reclutadores / Empresas
 * GET /api/candidates/search
 * Query params: jobId (int), location (string), poderaOnly (boolean)
 */
exports.searchCandidatesForJob = async (req, res) => {
  try {
    const { jobId, location, poderaOnly } = req.query;

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'El parámetro jobId es obligatorio para jerarquizar candidatos.' });
    }

    let queryParams = [jobId];
    let whereClauses = [];

    if (location) {
      whereClauses.push("cp.location LIKE ?");
      queryParams.push(`%${location}%`);
    }

    let sql = `
      SELECT 
        cp.id AS candidate_profile_id,
        cp.first_name,
        cp.last_name,
        cp.headline,
        cp.location,
        COUNT(DISTINCT js.skill_id) AS total_job_skills,
        COUNT(DISTINCT cs.skill_id) AS matched_skills,
        SUM(CASE WHEN cs.is_podera_verified = TRUE THEN 1 ELSE 0 END) AS podera_verified_count,
        -- FÓRMULA DE MATCHING PONDERADO PODERAGROUP:
        -- Skill Normal = +10 pts * importancia
        -- Skill Podera Verified = +15 pts * importancia (+50% prioridad)
        ROUND(
          COALESCE(SUM(
            CASE 
              WHEN cs.is_podera_verified = TRUE THEN js.importance_weight * 15.0
              WHEN cs.skill_id IS NOT NULL THEN js.importance_weight * 10.0
              ELSE 0
            END
          ), 0), 2
        ) AS total_weighted_score,
        GROUP_CONCAT(
          DISTINCT CONCAT(s.name, IF(cs.is_podera_verified, ' [PODERA VERIFIED ★]', '')) 
          SEPARATOR ', '
        ) AS candidate_matched_skills
      FROM candidate_profiles cp
      INNER JOIN candidate_skills cs ON cp.id = cs.candidate_profile_id
      INNER JOIN job_skills js ON cs.skill_id = js.skill_id AND js.job_id = ?
      INNER JOIN skills s ON cs.skill_id = s.id
    `;

    if (whereClauses.length > 0) {
      sql += ` WHERE ` + whereClauses.join(" AND ");
    }

    sql += ` GROUP BY cp.id`;

    if (poderaOnly === 'true') {
      sql += ` HAVING podera_verified_count > 0`;
    }

    sql += ` ORDER BY total_weighted_score DESC, podera_verified_count DESC, cp.first_name ASC`;

    const [candidates] = await db.query(sql, queryParams);

    return res.status(200).json({
      success: true,
      jobId,
      candidatesCount: candidates.length,
      data: candidates
    });

  } catch (error) {
    console.error('Error al jerarquizar candidatos:', error);
    return res.status(500).json({ success: false, message: 'Error al realizar el matching de candidatos.' });
  }
};
