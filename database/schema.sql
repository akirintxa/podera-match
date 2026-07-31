-- ================================================================
-- PODERA MATCH - ESQUEMA DE BASE DE DATOS MYSQL (DDL)
-- MVP: Plataforma de búsqueda de empleo y certificación PoderaGroup
-- ================================================================

CREATE DATABASE IF NOT EXISTS `podera_match_db` 
  DEFAULT CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE `podera_match_db`;

-- 1. TABLA DE ROLES
CREATE TABLE IF NOT EXISTS `roles` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(50) NOT NULL UNIQUE, -- 'Candidato', 'Empresa', 'Administrador'
    `description` VARCHAR(255) NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. TABLA DE USUARIOS
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `role_id` INT NOT NULL,
    `email` VARCHAR(191) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `is_active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_users_roles` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX `idx_users_email` (`email`)
) ENGINE=InnoDB;

-- 3. PERFILES DE CANDIDATOS
CREATE TABLE IF NOT EXISTS `candidate_profiles` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL UNIQUE,
    `first_name` VARCHAR(100) NOT NULL,
    `last_name` VARCHAR(100) NOT NULL,
    `phone` VARCHAR(30) NULL,
    `location` VARCHAR(150) NOT NULL, -- Ciudad / Estado / País
    `postal_code` VARCHAR(20) NULL,
    `bio` TEXT NULL,
    `hobbies` TEXT NULL,
    `headline` VARCHAR(200) NULL, -- Ej: "Desarrollador Full-Stack Sr"
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_candidate_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_candidate_location` (`location`)
) ENGINE=InnoDB;

-- 3.1. ESTUDIOS DEL CANDIDATO
CREATE TABLE IF NOT EXISTS `candidate_education` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `candidate_profile_id` INT NOT NULL,
    `degree_type` VARCHAR(50) NOT NULL, -- Grado, Máster, Bootcamp, Curso, etc.
    `title` VARCHAR(150) NOT NULL,
    `institution` VARCHAR(150) NOT NULL,
    `year_completed` INT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_ce_candidate` FOREIGN KEY (`candidate_profile_id`) REFERENCES `candidate_profiles` (`id`) ON DELETE CASCADE,
    INDEX `idx_ce_candidate` (`candidate_profile_id`)
) ENGINE=InnoDB;

-- 3.2. EXPERIENCIA LABORAL DEL CANDIDATO
CREATE TABLE IF NOT EXISTS `candidate_experience` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `candidate_profile_id` INT NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `company` VARCHAR(150) NOT NULL,
    `period` VARCHAR(50) NOT NULL,
    `description` TEXT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_cx_candidate` FOREIGN KEY (`candidate_profile_id`) REFERENCES `candidate_profiles` (`id`) ON DELETE CASCADE,
    INDEX `idx_cx_candidate` (`candidate_profile_id`)
) ENGINE=InnoDB;

-- 4. PERFILES DE EMPRESAS
CREATE TABLE IF NOT EXISTS `company_profiles` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL UNIQUE,
    `company_name` VARCHAR(150) NOT NULL,
    `tax_id` VARCHAR(50) NULL, -- RFC, NIF, RUT, RUC
    `industry` VARCHAR(100) NULL,
    `website` VARCHAR(255) NULL,
    `location` VARCHAR(150) NOT NULL,
    `description` TEXT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_company_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_company_location` (`location`)
) ENGINE=InnoDB;

-- 5. TABLA DE HABILIDADES (SKILLS)
CREATE TABLE IF NOT EXISTS `skills` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL UNIQUE,
    `category` VARCHAR(100) DEFAULT 'General', -- Tech, Soft Skills, Data, etc.
    `description` VARCHAR(255) NULL,
    INDEX `idx_skills_name` (`name`)
) ENGINE=InnoDB;

-- 6. TABLA DE CURSOS PODERAGROUP
CREATE TABLE IF NOT EXISTS `courses` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(200) NOT NULL,
    `code` VARCHAR(50) NOT NULL UNIQUE, -- Ej: 'POD-REACT-2024'
    `description` TEXT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- RELACIÓN CURSOS <-> HABILIDADES (Cursos que otorgan habilidades oficiales)
CREATE TABLE IF NOT EXISTS `course_skills` (
    `course_id` INT NOT NULL,
    `skill_id` INT NOT NULL,
    PRIMARY KEY (`course_id`, `skill_id`),
    CONSTRAINT `fk_cs_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_cs_skill` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. TABLA DE CERTIFICADOS PODERAGROUP
CREATE TABLE IF NOT EXISTS `certificates` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `unique_code` VARCHAR(64) NOT NULL UNIQUE, -- Token único Hash/UUID (ej: "PODERA-88A9-9F2B")
    `course_id` INT NOT NULL,
    `assigned_candidate_id` INT NULL, -- Se vincula cuando el candidato valida el certificado
    `issued_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `is_claimed` BOOLEAN DEFAULT FALSE,
    CONSTRAINT `fk_cert_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_cert_candidate` FOREIGN KEY (`assigned_candidate_id`) REFERENCES `candidate_profiles` (`id`) ON DELETE SET NULL,
    INDEX `idx_cert_code` (`unique_code`)
) ENGINE=InnoDB;

-- 8. HABILIDADES DEL CANDIDATO (Incluye validación PoderaGroup)
CREATE TABLE IF NOT EXISTS `candidate_skills` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `candidate_profile_id` INT NOT NULL,
    `skill_id` INT NOT NULL,
    `is_podera_verified` BOOLEAN DEFAULT FALSE,
    `certificate_id` INT NULL,
    `years_experience` DECIMAL(3,1) DEFAULT 0.0,
    `verified_at` TIMESTAMP NULL,
    UNIQUE KEY `uk_candidate_skill` (`candidate_profile_id`, `skill_id`),
    CONSTRAINT `fk_cs_candidate` FOREIGN KEY (`candidate_profile_id`) REFERENCES `candidate_profiles` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_cs_skill_ref` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_cs_certificate` FOREIGN KEY (`certificate_id`) REFERENCES `certificates` (`id`) ON DELETE SET NULL,
    INDEX `idx_cs_verified` (`candidate_profile_id`, `is_podera_verified`)
) ENGINE=InnoDB;

-- 9. TABLA DE VACANTES (JOBS)
CREATE TABLE IF NOT EXISTS `jobs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `company_profile_id` INT NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `description` TEXT NOT NULL,
    `employment_type` ENUM('Full-time', 'Part-time', 'Contract', 'Remote', 'Hybrid') DEFAULT 'Full-time',
    `location` VARCHAR(150) NOT NULL, -- Ubicación de la vacante
    `salary_min` DECIMAL(10, 2) NULL,
    `salary_max` DECIMAL(10, 2) NULL,
    `show_salary` BOOLEAN DEFAULT TRUE,
    `status` ENUM('active', 'closed', 'draft') DEFAULT 'active',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_jobs_company` FOREIGN KEY (`company_profile_id`) REFERENCES `company_profiles` (`id`) ON DELETE CASCADE,
    INDEX `idx_jobs_location` (`location`),
    INDEX `idx_jobs_status` (`status`)
) ENGINE=InnoDB;

-- 10. HABILIDADES REQUERIDAS POR VACANTE (JOB SKILLS)
CREATE TABLE IF NOT EXISTS `job_skills` (
    `job_id` INT NOT NULL,
    `skill_id` INT NOT NULL,
    `is_mandatory` BOOLEAN DEFAULT TRUE,
    `importance_weight` INT DEFAULT 1, -- Peso (1-5) para el cálculo de match
    PRIMARY KEY (`job_id`, `skill_id`),
    CONSTRAINT `fk_js_job` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_js_skill` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 11. TABLA DE POSTULACIONES (APPLICATIONS)
CREATE TABLE IF NOT EXISTS `applications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `job_id` INT NOT NULL,
    `candidate_profile_id` INT NOT NULL,
    `match_score` DECIMAL(5,2) NOT NULL DEFAULT 0.00, -- Score calculado al postular
    `status` ENUM('pending', 'reviewing', 'accepted', 'rejected') DEFAULT 'pending',
    `applied_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `uk_job_candidate` (`job_id`, `candidate_profile_id`),
    CONSTRAINT `fk_app_job` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_app_candidate` FOREIGN KEY (`candidate_profile_id`) REFERENCES `candidate_profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- SEED DATOS DE PRUEBA (OPCIONAL EN ENTORNOS DEV)
INSERT INTO `roles` (`name`, `description`) VALUES 
('Candidato', 'Usuario postulante a empleos'),
('Empresa', 'Entidad corporativa publicadora de vacantes'),
('Administrador', 'Gestor de plataforma y certificados PoderaGroup');

INSERT INTO `skills` (`name`, `category`) VALUES
('Node.js', 'Backend'),
('React', 'Frontend'),
('MySQL', 'Database'),
('TypeScript', 'Languages'),
('Docker', 'DevOps');

INSERT INTO `courses` (`title`, `code`, `description`) VALUES
('Especialización Full-Stack Node.js & React', 'POD-FS-01', 'Curso intensivo PoderaGroup con certificación oficial.');

INSERT INTO `course_skills` (`course_id`, `skill_id`) 
SELECT c.id, s.id FROM `courses` c, `skills` s WHERE c.code = 'POD-FS-01' AND s.name IN ('Node.js', 'React', 'MySQL');

INSERT INTO `certificates` (`unique_code`, `course_id`) VALUES
('PODERA-CERT-2024-NODE-REACT-001', 1),
('PODERA-CERT-2024-DEV-002', 1);

-- DUMMY DATA PARA EL MVP (Hardcoded IDs: Empresa = 1, Candidato = 101)
INSERT IGNORE INTO `users` (`id`, `role_id`, `email`, `password_hash`) VALUES 
(1, 2, 'empresa@podera.com', 'hash'), 
(101, 1, 'candidato@podera.com', 'hash');

INSERT IGNORE INTO `company_profiles` (`id`, `user_id`, `company_name`, `location`) VALUES 
(1, 1, 'Tech Solutions Inc.', 'Madrid, España');

INSERT IGNORE INTO `candidate_profiles` (`id`, `user_id`, `first_name`, `last_name`, `location`, `headline`) VALUES 
(101, 101, 'Carlos', 'Mendoza', 'Madrid, España', 'Full-Stack Developer');
