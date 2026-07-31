const db = require('../config/db');

exports.getJobs = async (req, res) => {
  try {
    const companyId = req.params.companyId;
    const [jobs] = await db.query(
      `SELECT * FROM jobs WHERE company_profile_id = ? ORDER BY created_at DESC`,
      [companyId]
    );
    return res.status(200).json({ success: true, data: jobs });
  } catch (error) {
    console.error('Error fetching company jobs:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.getJobById = async (req, res) => {
  try {
    const { companyId, jobId } = req.params;
    const [jobs] = await db.query(
      `SELECT * FROM jobs WHERE id = ? AND company_profile_id = ?`,
      [jobId, companyId]
    );
    if (jobs.length === 0) {
      return res.status(404).json({ success: false, message: 'Vacante no encontrada' });
    }
    // Fetch associated skills
    const [skills] = await db.query(
      `SELECT js.skill_id, s.name, js.is_mandatory, js.importance_weight
       FROM job_skills js
       INNER JOIN skills s ON js.skill_id = s.id
       WHERE js.job_id = ?`,
      [jobId]
    );
    return res.status(200).json({ success: true, data: jobs[0], skills });
  } catch (error) {
    console.error('Error fetching job:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.createJob = async (req, res) => {
  try {
    const companyId = req.params.companyId;
    const { title, description, employment_type, location, salary_min, salary_max, show_salary, showSalary, currency, postal_code, status, skills } = req.body;
    
    const showSal = show_salary !== undefined ? show_salary : (showSalary !== undefined ? showSalary : true);

    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      const [result] = await connection.query(
        `INSERT INTO jobs (company_profile_id, title, description, employment_type, location, salary_min, salary_max, show_salary, currency, postal_code, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [companyId, title, description, employment_type || 'Full-time', location, salary_min || null, salary_max || null, showSal ? 1 : 0, currency || 'EUR', postal_code || null, status || 'active']
      );
      
      const jobId = result.insertId;

      if (skills && Array.isArray(skills) && skills.length > 0) {
        for (const skill of skills) {
          await connection.query(
            `INSERT INTO job_skills (job_id, skill_id, is_mandatory, importance_weight) VALUES (?, ?, ?, ?)`,
            [jobId, skill.skill_id, skill.is_mandatory !== false, skill.importance_weight || 1]
          );
        }
      }

      await connection.commit();
      connection.release();

      return res.status(201).json({ success: true, message: 'Vacante creada exitosamente', jobId });
    } catch (err) {
      await connection.rollback();
      connection.release();
      throw err;
    }
  } catch (error) {
    console.error('Error creating job:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const { companyId, jobId } = req.params;
    const { title, description, employment_type, location, salary_min, salary_max, show_salary, showSalary, currency, postal_code, status, skills } = req.body;

    const showSal = show_salary !== undefined ? show_salary : (showSalary !== undefined ? showSalary : true);

    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      await connection.query(
        `UPDATE jobs SET title = ?, description = ?, employment_type = ?, location = ?, salary_min = ?, salary_max = ?, show_salary = ?, currency = ?, postal_code = ?, status = ?
         WHERE id = ? AND company_profile_id = ?`,
        [title, description, employment_type, location, salary_min || null, salary_max || null, showSal ? 1 : 0, currency || 'EUR', postal_code || null, status, jobId, companyId]
      );

      if (skills && Array.isArray(skills)) {
        await connection.query(`DELETE FROM job_skills WHERE job_id = ?`, [jobId]);
        for (const skill of skills) {
          await connection.query(
            `INSERT INTO job_skills (job_id, skill_id, is_mandatory, importance_weight) VALUES (?, ?, ?, ?)`,
            [jobId, skill.skill_id, skill.is_mandatory !== false, skill.importance_weight || 1]
          );
        }
      }

      await connection.commit();
      connection.release();

      return res.status(200).json({ success: true, message: 'Vacante actualizada exitosamente' });
    } catch (err) {
      await connection.rollback();
      connection.release();
      throw err;
    }
  } catch (error) {
    console.error('Error updating job:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const { companyId, jobId } = req.params;
    await db.query(`DELETE FROM jobs WHERE id = ? AND company_profile_id = ?`, [jobId, companyId]);
    return res.status(200).json({ success: true, message: 'Vacante eliminada exitosamente' });
  } catch (error) {
    console.error('Error deleting job:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.getJobApplications = async (req, res) => {
  try {
    const { companyId, jobId } = req.params;
    
    // First, verify the job belongs to the company
    const [jobRows] = await db.query(`SELECT id FROM jobs WHERE id = ? AND company_profile_id = ?`, [jobId, companyId]);
    if (jobRows.length === 0) {
      return res.status(403).json({ success: false, message: 'No tienes permiso para ver estas postulaciones o el trabajo no existe' });
    }

    const sql = `
      SELECT 
        a.id AS application_id,
        a.status AS application_status,
        a.applied_at,
        a.match_score AS saved_match_score,
        cp.id AS candidate_profile_id,
        cp.first_name,
        cp.last_name,
        cp.headline,
        cp.location,
        cp.postal_code,
        cp.bio,
        cp.hobbies,
        cp.phone,
        u.email,
        (SELECT COUNT(*) FROM job_skills WHERE job_id = a.job_id) AS total_job_skills,
        COUNT(DISTINCT js.skill_id) AS matched_skills,
        SUM(CASE WHEN cs.is_podera_verified = TRUE THEN 1 ELSE 0 END) AS podera_verified_count,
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
      FROM applications a
      INNER JOIN candidate_profiles cp ON a.candidate_profile_id = cp.id
      INNER JOIN users u ON cp.user_id = u.id
      LEFT JOIN candidate_skills cs ON cp.id = cs.candidate_profile_id
      LEFT JOIN job_skills js ON cs.skill_id = js.skill_id AND js.job_id = a.job_id
      LEFT JOIN skills s ON cs.skill_id = s.id
      WHERE a.job_id = ?
      GROUP BY a.id, cp.id, a.job_id
      ORDER BY total_weighted_score DESC, podera_verified_count DESC, a.applied_at DESC
    `;
    
    const [applications] = await db.query(sql, [jobId]);
    return res.status(200).json({ success: true, count: applications.length, data: applications });
  } catch (error) {
    console.error('Error fetching applications:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const { companyId, appId } = req.params;
    const { status } = req.body; 
    
    const [appRows] = await db.query(`
      SELECT a.id FROM applications a
      INNER JOIN jobs j ON a.job_id = j.id
      WHERE a.id = ? AND j.company_profile_id = ?
    `, [appId, companyId]);

    if (appRows.length === 0) {
      return res.status(403).json({ success: false, message: 'No tienes permiso o la postulación no existe' });
    }

    await db.query(`UPDATE applications SET status = ? WHERE id = ?`, [status, appId]);
    return res.status(200).json({ success: true, message: 'Estado actualizado' });
  } catch (error) {
    console.error('Error updating application status:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

exports.searchCandidates = async (req, res) => {
  try {
    const { keyword, location, skills, poderaOnly } = req.query;
    // skills = comma-separated list of skill IDs e.g. "1,2,3"

    const whereParams = [];
    const conditions = [];

    if (keyword && keyword.trim()) {
      const terms = keyword.trim().split(/\s+/).filter(Boolean);
      if (terms.length > 0) {
        const kwClauses = terms.map(() => `(cp.first_name LIKE ? OR cp.last_name LIKE ? OR cp.headline LIKE ?)`);
        conditions.push(`(${kwClauses.join(' OR ')})`);
        terms.forEach(t => {
          const pat = `%${t}%`;
          whereParams.push(pat, pat, pat);
        });
      }
    }

    if (location && location.trim()) {
      conditions.push(`LOWER(cp.location) LIKE ?`);
      whereParams.push(`%${location.trim().toLowerCase()}%`);
    }

    if (poderaOnly === 'true') {
      conditions.push(`EXISTS (
        SELECT 1 FROM candidate_skills cs2 
        WHERE cs2.candidate_profile_id = cp.id AND cs2.is_podera_verified = TRUE
      )`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    let hasSkillFilter = false;
    let skillIds = [];
    const selectParams = [];

    if (skills) {
      skillIds = skills.split(',').map(s => parseInt(s.trim())).filter(Boolean);
      if (skillIds.length > 0) {
        hasSkillFilter = true;
        selectParams.push(...skillIds);
      }
    }

    let sql = `
      SELECT
        cp.id AS candidate_profile_id,
        cp.first_name,
        cp.last_name,
        cp.headline,
        cp.location,
        cp.bio,
        COUNT(DISTINCT cs.skill_id) AS total_skills,
        SUM(CASE WHEN cs.is_podera_verified = TRUE THEN 1 ELSE 0 END) AS podera_verified_count,
        EXISTS (
          SELECT 1 FROM candidate_education ce 
          WHERE ce.candidate_profile_id = cp.id AND ce.degree_type IN ('Grado', 'Máster', 'Doctorado', 'Licenciatura')
        ) AS has_university_degree,
        GROUP_CONCAT(
          DISTINCT CONCAT(s.name, IF(cs.is_podera_verified, ' ★', ''))
          ORDER BY cs.is_podera_verified DESC, s.name ASC
          SEPARATOR ', '
        ) AS skill_list
        ${hasSkillFilter ? `, COUNT(DISTINCT CASE WHEN cs.skill_id IN (${skillIds.map(() => '?').join(',')}) THEN cs.skill_id END) AS matched_filter_skills, ${skillIds.length} AS total_filter_skills` : ''}
      FROM candidate_profiles cp
      LEFT JOIN candidate_skills cs ON cp.id = cs.candidate_profile_id
      LEFT JOIN skills s ON cs.skill_id = s.id
      ${whereClause}
      GROUP BY cp.id
      ${hasSkillFilter ? 'HAVING matched_filter_skills > 0' : ''}
      ORDER BY ${hasSkillFilter ? 'matched_filter_skills DESC, ' : ''}podera_verified_count DESC, total_skills DESC
    `;

    const finalParams = [...selectParams, ...whereParams];

    const [candidates] = await db.query(sql, finalParams);
    return res.status(200).json({ success: true, count: candidates.length, data: candidates });
  } catch (error) {
    console.error('Error searching candidates:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
