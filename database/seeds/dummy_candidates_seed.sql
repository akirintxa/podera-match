SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- ==============================================================================
-- SEMILLA DE VACANTES Y CANDIDATOS ALEATORIOS PARA PRUEBAS (PODERA MATCH)
-- ==============================================================================

-- 1. Vacantes adicionales para la Empresa #1
INSERT IGNORE INTO jobs (id, company_profile_id, title, description, employment_type, location, salary_min, salary_max, currency, postal_code, status) VALUES
(3, 1, 'Desarrollador Full-Stack Senior', 'Buscamos un desarrollador Full-Stack apasionado por Node.js, React y MySQL con experiencia en arquitectura de software y CI/CD.', 'Full-time', 'Madrid, España', 45000.00, 60000.00, 'EUR', '28001', 'active'),
(4, 1, 'DevOps & Cloud Engineer Specialist', 'Responsable de la infraestructura en AWS, Docker, Kubernetes y pipelines CI/CD automatizados.', 'Remote', 'Barcelona, España', 50000.00, 70000.00, 'EUR', '08001', 'active'),
(5, 1, 'Diseñador UI/UX & Producto Digital', 'Buscamos un diseñador con excelente dominio de Figma, prototipado y pruebas de usabilidad con usuarios.', 'Hybrid', 'México DF, México', 25000.00, 35000.00, 'USD', '01000', 'active'),
(6, 1, 'Data Analyst & BI Specialist', 'Extracción y modelado de datos con SQL, Python, Power BI y Tableau para la toma de decisiones estratégicas.', 'Full-time', 'Bogotá, Colombia', 18000.00, 28000.00, 'USD', '110111', 'active');

-- Requerimientos de skills para las nuevas vacantes
INSERT IGNORE INTO job_skills (job_id, skill_id, is_mandatory, importance_weight) VALUES
-- Job 3: Full-stack
(3, 1, 1, 2), -- Node.js
(3, 2, 1, 2), -- React
(3, 3, 1, 1), -- MySQL
(3, 4, 0, 1), -- TypeScript
(3, 42, 0, 1), -- Trabajo en equipo
-- Job 4: DevOps
(4, 5, 1, 2), -- Docker
(4, 24, 1, 2), -- Kubernetes
(4, 25, 1, 2), -- AWS
(4, 28, 1, 1), -- CI/CD
(4, 30, 0, 1), -- Linux
-- Job 5: UI/UX
(5, 63, 1, 2), -- UI/UX Design
(5, 64, 1, 2), -- Figma
(5, 46, 0, 1), -- Creatividad
-- Job 6: Data Analyst
(6, 6, 1, 2), -- Python
(6, 23, 1, 2), -- SQL
(6, 37, 1, 2), -- Data Analysis
(6, 38, 0, 1); -- Power BI

-- 2. Cursos oficiales PoderaGroup adicionales
INSERT IGNORE INTO courses (id, title, code, description) VALUES
(2, 'Certificación en DevOps & Cloud Architecture', 'POD-DEVOPS-02', 'Formación oficial PoderaGroup en Docker, Kubernetes y AWS.'),
(3, 'Masterclass en UI/UX & Prototipado Avanzado', 'POD-UIUX-03', 'Certificación profesional PoderaGroup en Figma e interfaces web.');

INSERT IGNORE INTO course_skills (course_id, skill_id) VALUES
(2, 5), (2, 24), (2, 25),
(3, 63), (3, 64);

-- 3. Certificados PoderaGroup creados para asignar
INSERT IGNORE INTO certificates (id, unique_code, course_id, is_claimed) VALUES
(10, 'PODERA-CERT-DEVOPS-101', 2, 1),
(11, 'PODERA-CERT-DEVOPS-102', 2, 1),
(12, 'PODERA-CERT-UIUX-103', 3, 1),
(13, 'PODERA-CERT-FS-104', 1, 1);

-- ==============================================================================
-- 4. INSERCIÓN DE 15 CANDIDATOS DIVERSOS
-- ==============================================================================

-- Candidate 102: Sofía Rodríguez (Full-Stack Sr - Madrid, España) [PODERA VERIFIED]
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (102, 1, 'sofia.rodriguez@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(102, 102, 'Sofía', 'Rodríguez', '+34 611 222 333', 'Madrid, España', 'Ingeniera de Software apasionada por arquitecturas escalables, Node.js y desarrollo frontend reactivo.', 'Ajedrez de alta competición, Senderismo, Podcast de tecnología', 'Senior Full-Stack Developer');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified, certificate_id) VALUES
(102, 1, 1, 13), -- Node.js (Verified)
(102, 2, 1, 13), -- React (Verified)
(102, 3, 1, 13), -- MySQL (Verified)
(102, 4, 0, NULL), -- TypeScript
(102, 5, 0, NULL), -- Docker
(102, 42, 0, NULL), -- Trabajo en equipo
(102, 49, 0, NULL); -- Comunicación efectiva

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(102, 'Grado', 'Ingeniería del Software', 'Universidad Complutense de Madrid', 2020),
(102, 'Máster', 'Máster en Arquitectura de Software', 'UPM', 2022);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(102, 'Full-Stack Lead', 'Indra Systems', '2022 - Presente', 'Liderazgo de equipo de 6 desarrolladores creando microservicios Node.js y dashboards React.'),
(102, 'Frontend Developer', 'Cabify', '2020 - 2022', 'Desarrollo de interfaces de usuario optimizadas en React y TypeScript.');

-- Candidate 103: Mateo Benítez (DevOps Expert - Barcelona, España) [PODERA VERIFIED]
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (103, 1, 'mateo.benitez@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(103, 103, 'Mateo', 'Benítez', '+34 622 333 444', 'Barcelona, España', 'Especialista en infraestructura Cloud, automatización CI/CD e infraestructura como código.', 'Ciclismo urbano, Fotografía analógica, Domótica', 'DevOps & Cloud Engineer');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified, certificate_id) VALUES
(103, 5, 1, 10), -- Docker (Verified)
(103, 24, 1, 10), -- Kubernetes (Verified)
(103, 25, 1, 10), -- AWS (Verified)
(103, 28, 0, NULL), -- CI/CD
(103, 30, 0, NULL), -- Linux
(103, 29, 0, NULL); -- Git

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(103, 'Grado', 'Ingeniería de Telecomunicaciones', 'Universitat Politècnica de Catalunya', 2019),
(103, 'Bootcamp', 'Cloud Architecture Specialist', 'PoderaGroup Academy', 2023);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(103, 'Senior Cloud Engineer', 'eDreams ODIGEO', '2021 - Presente', 'Gestión de clusters EKS en AWS y despliegues con Terraform y GitHub Actions.');

-- Candidate 104: Valentina Gómez (UX/UI Lead - México DF, México) [PODERA VERIFIED]
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (104, 1, 'valentina.gomez@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(104, 104, 'Valentina', 'Gómez', '+52 55 1234 5678', 'México DF, México', 'Diseñadora de Experiencia de Usuario enfocada en investigación con usuarios y Design Systems.', 'Ilustración digital, Cerámica, Viajes culturales', 'Lead UX/UI Designer');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified, certificate_id) VALUES
(104, 63, 1, 12), -- UI/UX Design (Verified)
(104, 64, 1, 12), -- Figma (Verified)
(104, 65, 0, NULL), -- Adobe XD
(104, 46, 0, NULL), -- Creatividad
(104, 49, 0, NULL); -- Comunicación

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(104, 'Grado', 'Licenciatura en Diseño de Interacción', 'UNAM México', 2021);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(104, 'Lead UI Designer', 'Kavak México', '2022 - Presente', 'Creación del sistema de diseño unificado y prototipos de alta fidelidad.');

-- Candidate 105: Alejandro Silva (Frontend Developer - Caracas, Venezuela)
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (105, 1, 'alejandro.silva@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(105, 105, 'Alejandro', 'Silva', '+58 414 987 6543', 'Caracas, Venezuela', 'Desarrollador web enfocado en React, JavaScript moderno y diseño responsive.', 'Gaming competitivo, Guitarra eléctrica, Cocina italiana', 'Frontend Web Developer');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified) VALUES
(105, 2, 0), -- React
(105, 31, 0), -- JavaScript
(105, 16, 0), -- HTML5
(105, 17, 0), -- CSS3
(105, 18, 0); -- Next.js

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(105, 'Grado', 'Licenciatura en Computación', 'Universidad Central de Venezuela', 2023);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(105, 'Frontend Dev', 'Empresas Polar Tech', '2023 - Presente', 'Desarrollo de portales internos empresariales con React y Redux.');

-- Candidate 106: Camilo Martínez (Data Analyst - Bogotá, Colombia)
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (106, 1, 'camilo.martinez@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(106, 106, 'Camilo', 'Martínez', '+57 310 456 7890', 'Bogotá, Colombia', 'Analista de Datos con fuerte background en SQL, Python y tableros interactivos Power BI.', 'Running maratones, Café de especialidad, Lectura', 'Data & Business Intelligence Analyst');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified) VALUES
(106, 6, 0), -- Python
(106, 23, 0), -- SQL
(106, 37, 0), -- Data Analysis
(106, 38, 0), -- Power BI
(106, 41, 0); -- Excel Avanzado

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(106, 'Grado', 'Ingeniería Industrial', 'Universidad de los Andes', 2021);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(106, 'Data Analyst', 'Rappi Colombia', '2022 - Presente', 'Análisis de cohortes de usuarios y dashboards ejecutivos en Power BI.');

-- Candidate 107: Lucía Fernández (Full-Stack Mid - Valencia, España)
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (107, 1, 'lucia.fernandez@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(107, 107, 'Lucía', 'Fernández', '+34 633 444 555', 'Valencia, España', 'Desarrolladora apasionada por el ecosistema Node.js, Express y bases de datos relacionales.', 'Yoga, Jardinería urbana, Voluntariado', 'Full-Stack Software Engineer');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified) VALUES
(107, 1, 0), -- Node.js
(107, 2, 0), -- React
(107, 3, 0), -- MySQL
(107, 9, 0), -- Express
(107, 43, 0); -- Resolución de problemas

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(107, 'Bootcamp', 'Full Stack Web Development', 'Ironhack Valencia', 2022);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(107, 'Web Developer', 'Mercadona Tech', '2023 - Presente', 'Mantenimiento e implementación de nuevas funciones en la app de compras.');

-- Candidate 108: Gabriel Torres (Backend Python Specialist - Buenos Aires, Argentina)
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (108, 1, 'gabriel.torres@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(108, 108, 'Gabriel', 'Torres', '+54 11 9876 5432', 'Buenos Aires, Argentina', 'Especialista en desarrollo Backend con Python, Django, FastAPI y PostgreSQL.', 'Tango, Asados de fin de semana, Software libre', 'Backend Python Engineer');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified) VALUES
(108, 6, 0), -- Python
(108, 10, 0), -- Django
(108, 20, 0), -- PostgreSQL
(108, 12, 0), -- REST APIs
(108, 5, 0); -- Docker

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(108, 'Grado', 'Licenciatura en Ciencias de la Computación', 'Universidad de Buenos Aires (UBA)', 2020);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(108, 'Backend Developer', 'Mercado Libre', '2021 - Presente', 'Desarrollo de servicios de pagos y procesamiento distribuido de eventos.');

-- Candidate 109: Mariana Morales (Scrum Master & PM - Madrid, España)
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (109, 1, 'mariana.morales@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(109, 109, 'Mariana', 'Morales', '+34 644 555 666', 'Madrid, España', 'Líder de proyectos tecnológicos apasionada por agilidad, facilitación de equipos y OKRs.', 'Mindfulness, Tenis, Producción de eventos', 'Agile Project Manager & Scrum Master');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified) VALUES
(109, 55, 0), -- Liderazgo de equipos
(109, 56, 0), -- Gestión de proyectos
(109, 57, 0), -- Scrum / Agile
(109, 62, 0), -- OKRs / KPIs
(109, 49, 0); -- Comunicación efectiva

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(109, 'Grado', 'Administración y Dirección de Empresas', 'IE Business School', 2018),
(109, 'Curso', 'Professional Scrum Master (PSM I)', 'Scrum.org', 2021);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(109, 'Scrum Master Lead', 'BBVA España', '2021 - Presente', 'Facilitación de sprints y reuniones ágiles para 3 squads multifuncionales.');

-- Candidate 110: Daniel Castro (Mobile Developer - Santiago, Chile)
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (110, 1, 'daniel.castro@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(110, 110, 'Daniel', 'Castro', '+56 9 8765 4321', 'Santiago, Chile', 'Desarrollador de aplicaciones móviles en React Native, iOS y Android con Flutter.', 'Snowboard, Trekking en la Cordillera, Producción musical', 'Mobile App Developer (React Native / Flutter)');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified) VALUES
(110, 19, 0), -- React Native
(110, 2, 0), -- React
(110, 4, 0), -- TypeScript
(110, 31, 0); -- JavaScript

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(110, 'Grado', 'Ingeniería Civil Informática', 'Universidad de Chile', 2022);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(110, 'Mobile Engineer', 'LATAM Airlines', '2022 - Presente', 'Construcción del módulo de check-in móvil de la aplicación oficial.');

-- Candidate 111: Elena Ramírez (Asistente Administrativo - Caracas, Venezuela)
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (111, 1, 'elena.ramirez@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(111, 111, 'Elena', 'Ramírez', '+58 412 111 2233', 'Caracas, Venezuela', 'Profesional de la administración con 5 años de experiencia en gestión documental y atención al cliente.', 'Pastelería, Organización de eventos, Lectura', 'Asistente Administrativa & Coordinadora de Oficina');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified) VALUES
(111, 41, 0), -- Excel Avanzado
(111, 47, 0), -- Gestión del tiempo
(111, 49, 0), -- Comunicación efectiva
(111, 51, 0); -- Redacción profesional

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(111, 'Grado', 'Técnico Superior en Administración', 'IUTIRLA Caracas', 2020);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(111, 'Asistente de Gerencia', 'Banesco Banco Universal', '2020 - 2024', 'Manejo de agenda ejecutiva, correspondencia e informes de gestión.');

-- Candidate 112: Andrés Navarro (Frontend React Developer - Caracas, Venezuela)
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (112, 1, 'andres.navarro@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(112, 112, 'Andrés', 'Navarro', '+58 416 555 4433', 'Caracas, Venezuela', 'Desarrollador Frontend apasionado por las interfaces limpias, React, HTML5 y TailwindCSS.', 'Béisbol, Videojuegos RPG, Streaming', 'Frontend React Developer');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified) VALUES
(112, 2, 0), -- React
(112, 31, 0), -- JavaScript
(112, 16, 0), -- HTML5
(112, 17, 0); -- CSS3

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(112, 'Curso', 'Desarrollo Web Frontend', 'Platzi', 2023);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(112, 'Desarrollador Junior', 'Software Factory Caracas', '2023 - Presente', 'Maquetación e integración de componentes en React.');

-- Candidate 113: Claudia Ortega (Full-Stack Engineer - Madrid, España)
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (113, 1, 'claudia.ortega@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(113, 113, 'Claudia', 'Ortega', '+34 655 666 777', 'Madrid, España', 'Desarrolladora Full-Stack con fuerte inclinación por MySQL, Node.js y buenas prácticas TDD.', 'Natación, Piano, Astronomía', 'Full-Stack Software Engineer');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified) VALUES
(113, 1, 0), -- Node.js
(113, 2, 0), -- React
(113, 3, 0), -- MySQL
(113, 4, 0); -- TypeScript

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(113, 'Grado', 'Ingeniería Informática', 'Universidad Autónoma de Madrid', 2021);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(113, 'Software Engineer', 'Glovo España', '2022 - Presente', 'Desarrollo de servicios backend para el procesamiento de pedidos en tiempo real.');

-- Candidate 114: Javier Ortiz (Cloud & DevOps Architect - Madrid, España) [PODERA VERIFIED]
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (114, 1, 'javier.ortiz@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(114, 114, 'Javier', 'Ortiz', '+34 666 777 888', 'Madrid, España', 'Arquitecto Cloud certificado especializado en migraciones a AWS y entornos Kubernetes en producción.', 'Alpinismo, Fotografías nocturnas, IA generativa', 'Cloud & DevOps Architect');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified, certificate_id) VALUES
(114, 5, 1, 11), -- Docker (Verified)
(114, 24, 1, 11), -- Kubernetes (Verified)
(114, 25, 1, 11), -- AWS (Verified)
(114, 28, 0, NULL); -- CI/CD

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(114, 'Grado', 'Ingeniería en Sistemas de Información', 'Universidad Carlos III de Madrid', 2018);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(114, 'Senior DevOps Architect', 'Telefónica Tech', '2020 - Presente', 'Diseño de la infraestructura multi-cloud de clientes corporativos.');

-- Candidate 115: Patricia Mendoza (Diseñadora UX/UI - Madrid, España)
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (115, 1, 'patricia.mendoza@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(115, 115, 'Patricia', 'Mendoza', '+34 677 888 999', 'Madrid, España', 'Diseñadora gráfica convertida en especialista UX/UI, apasionada por la accesibilidad y el diseño limpio.', 'Pintura en acuarela, Escultura, Cine independiente', 'UX/UI Designer & Visual Specialist');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified) VALUES
(115, 63, 0), -- UI/UX Design
(115, 64, 0), -- Figma
(115, 66, 0); -- Diseño gráfico

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(115, 'Grado', 'Diseño Gráfico y Visual', 'ESNE Madrid', 2021);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(115, 'UI Designer', 'Idealista', '2022 - Presente', 'Rediseño de la interfaz web y móvil para búsqueda de inmuebles.');

-- Candidate 116: Rodrigo Morales (Java & Spring Boot Engineer - Lima, Perú)
INSERT IGNORE INTO users (id, role_id, email, password_hash) VALUES (116, 1, 'rodrigo.morales@podera.com', 'hash');
INSERT IGNORE INTO candidate_profiles (id, user_id, first_name, last_name, phone, location, bio, hobbies, headline) VALUES
(116, 116, 'Rodrigo', 'Morales', '+51 987 654 321', 'Lima, Perú', 'Desarrollador Backend Senior especializado en Java, Spring Boot, microservicios y Oracle SQL.', 'Ajedrez, Gastronomía peruana, Historia antigua', 'Senior Java / Spring Boot Backend Engineer');

INSERT IGNORE INTO candidate_skills (candidate_profile_id, skill_id, is_podera_verified) VALUES
(116, 7, 0), -- Java
(116, 11, 0), -- Spring Boot
(116, 23, 0), -- SQL
(116, 20, 0); -- PostgreSQL

INSERT IGNORE INTO candidate_education (candidate_profile_id, degree_type, title, institution, year_completed) VALUES
(116, 'Grado', 'Ingeniería de Sistemas', 'Universidad Nacional Mayor de San Marcos', 2017);

INSERT IGNORE INTO candidate_experience (candidate_profile_id, title, company, period, description) VALUES
(116, 'Backend Lead', 'BCP Banco de Crédito del Perú', '2019 - Presente', 'Liderazgo técnico en la migración a microservicios bancarios.');


-- ==============================================================================
-- 5. POSTULACIONES DE CANDIDATOS A LAS VACANTES (APPLICATIONS)
-- ==============================================================================

-- Vacante #1: Asistente Administrativo (Caracas, Venezuela)
INSERT IGNORE INTO applications (job_id, candidate_profile_id, match_score, status) VALUES
(1, 111, 95.00, 'accepted'),  -- Elena Ramírez (Asistente)
(1, 101, 40.00, 'pending');    -- Carlos Mendoza

-- Vacante #2: Desarrollador frontend (Caracas, Venezuela)
INSERT IGNORE INTO applications (job_id, candidate_profile_id, match_score, status) VALUES
(2, 105, 90.00, 'reviewing'), -- Alejandro Silva
(2, 112, 85.00, 'pending'),   -- Andrés Navarro
(2, 101, 75.00, 'pending');   -- Carlos Mendoza

-- Vacante #3: Desarrollador Full-Stack Senior (Madrid, España)
INSERT IGNORE INTO applications (job_id, candidate_profile_id, match_score, status) VALUES
(3, 102, 98.00, 'reviewing'), -- Sofía Rodríguez (Verified Podera ★)
(3, 113, 85.00, 'pending'),   -- Claudia Ortega
(3, 107, 72.00, 'pending'),   -- Lucía Fernández
(3, 101, 65.00, 'rejected');  -- Carlos Mendoza

-- Vacante #4: DevOps & Cloud Engineer Specialist (Remote / Barcelona)
INSERT IGNORE INTO applications (job_id, candidate_profile_id, match_score, status) VALUES
(4, 103, 99.00, 'accepted'),  -- Mateo Benítez (Verified Podera ★)
(4, 114, 95.00, 'reviewing'), -- Javier Ortiz (Verified Podera ★)
(4, 108, 60.00, 'pending');   -- Gabriel Torres

-- Vacante #5: Diseñador UI/UX & Producto Digital (México DF)
INSERT IGNORE INTO applications (job_id, candidate_profile_id, match_score, status) VALUES
(5, 104, 97.00, 'reviewing'), -- Valentina Gómez (Verified Podera ★)
(5, 115, 80.00, 'pending');   -- Patricia Mendoza

-- Vacante #6: Data Analyst & BI Specialist (Bogotá)
INSERT IGNORE INTO applications (job_id, candidate_profile_id, match_score, status) VALUES
(6, 106, 92.00, 'pending');   -- Camilo Martínez
