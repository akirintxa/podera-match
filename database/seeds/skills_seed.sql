SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

-- Actualizar categorías de las skills existentes
UPDATE skills SET category = 'Técnicas - Backend' WHERE name = 'Node.js';
UPDATE skills SET category = 'Técnicas - Frontend' WHERE name = 'React';
UPDATE skills SET category = 'Técnicas - Base de Datos' WHERE name = 'MySQL';
UPDATE skills SET category = 'Técnicas - Lenguajes' WHERE name = 'TypeScript';
UPDATE skills SET category = 'Técnicas - DevOps' WHERE name = 'Docker';

-- Técnicas - Backend
INSERT IGNORE INTO skills (name, category, description) VALUES
('Python', 'Técnicas - Backend', 'Lenguaje versátil de alto nivel'),
('Java', 'Técnicas - Backend', 'Lenguaje orientado a objetos'),
('PHP', 'Técnicas - Backend', 'Lenguaje para desarrollo web del lado del servidor'),
('Express.js', 'Técnicas - Backend', 'Framework minimalista para Node.js'),
('Django', 'Técnicas - Backend', 'Framework web de alto nivel para Python'),
('Spring Boot', 'Técnicas - Backend', 'Framework Java para microservicios'),
('REST APIs', 'Técnicas - Backend', 'Diseño e implementación de APIs RESTful'),
('GraphQL', 'Técnicas - Backend', 'Lenguaje de consulta para APIs');

-- Técnicas - Frontend
INSERT IGNORE INTO skills (name, category, description) VALUES
('Vue.js', 'Técnicas - Frontend', 'Framework progresivo de JavaScript'),
('Angular', 'Técnicas - Frontend', 'Plataforma de desarrollo frontend de Google'),
('HTML5', 'Técnicas - Frontend', 'Lenguaje de marcado para páginas web'),
('CSS3', 'Técnicas - Frontend', 'Hojas de estilo en cascada v3'),
('Next.js', 'Técnicas - Frontend', 'Framework React para producción'),
('React Native', 'Técnicas - Frontend', 'Desarrollo móvil con React');

-- Técnicas - Base de Datos
INSERT IGNORE INTO skills (name, category, description) VALUES
('PostgreSQL', 'Técnicas - Base de Datos', 'Sistema de gestión de bases de datos relacional avanzado'),
('MongoDB', 'Técnicas - Base de Datos', 'Base de datos NoSQL orientada a documentos'),
('Redis', 'Técnicas - Base de Datos', 'Base de datos en memoria de alta velocidad'),
('SQL', 'Técnicas - Base de Datos', 'Lenguaje estándar para bases de datos relacionales');

-- Técnicas - DevOps
INSERT IGNORE INTO skills (name, category, description) VALUES
('Kubernetes', 'Técnicas - DevOps', 'Sistema de orquestación de contenedores'),
('AWS', 'Técnicas - DevOps', 'Amazon Web Services'),
('Azure', 'Técnicas - DevOps', 'Microsoft Azure - Servicios en la nube'),
('Google Cloud', 'Técnicas - DevOps', 'Google Cloud Platform'),
('CI/CD', 'Técnicas - DevOps', 'Integración y entrega continua'),
('Git', 'Técnicas - DevOps', 'Control de versiones distribuido'),
('Linux', 'Técnicas - DevOps', 'Administración de sistemas Linux');

-- Técnicas - Lenguajes
INSERT IGNORE INTO skills (name, category, description) VALUES
('JavaScript', 'Técnicas - Lenguajes', 'Lenguaje de programación para la web'),
('Go', 'Técnicas - Lenguajes', 'Lenguaje de programación de Google'),
('Rust', 'Técnicas - Lenguajes', 'Lenguaje de sistemas de alto rendimiento'),
('C#', 'Técnicas - Lenguajes', 'Lenguaje de programación de Microsoft'),
('Kotlin', 'Técnicas - Lenguajes', 'Lenguaje para Android y JVM');

-- Técnicas - Datos e IA
INSERT IGNORE INTO skills (name, category, description) VALUES
('Machine Learning', 'Técnicas - Datos e IA', 'Algoritmos y modelos de aprendizaje automático'),
('Data Analysis', 'Técnicas - Datos e IA', 'Análisis y visualización de datos'),
('Power BI', 'Técnicas - Datos e IA', 'Inteligencia empresarial de Microsoft'),
('Tableau', 'Técnicas - Datos e IA', 'Plataforma de análisis visual de datos'),
('TensorFlow', 'Técnicas - Datos e IA', 'Biblioteca de machine learning de Google'),
('Excel Avanzado', 'Técnicas - Datos e IA', 'Microsoft Excel avanzado con macros y pivot tables');

-- Habilidades Blandas
INSERT IGNORE INTO skills (name, category, description) VALUES
('Trabajo en equipo', 'Habilidades Blandas', 'Colaboración eficiente en grupos'),
('Resolución de problemas', 'Habilidades Blandas', 'Identificar y solucionar problemas complejos'),
('Adaptabilidad', 'Habilidades Blandas', 'Ajustarse a cambios y nuevas situaciones'),
('Pensamiento crítico', 'Habilidades Blandas', 'Análisis objetivo y evaluación de situaciones'),
('Creatividad e innovación', 'Habilidades Blandas', 'Generación de ideas originales'),
('Gestión del tiempo', 'Habilidades Blandas', 'Organización y priorización de tareas'),
('Aprendizaje continuo', 'Habilidades Blandas', 'Disposición para adquirir nuevos conocimientos');

-- Comunicación
INSERT IGNORE INTO skills (name, category, description) VALUES
('Comunicación efectiva', 'Comunicación', 'Transmisión clara y concisa de ideas'),
('Presentaciones ejecutivas', 'Comunicación', 'Presentar ante audiencias de alto nivel'),
('Redacción profesional', 'Comunicación', 'Escritura de documentos y reportes profesionales'),
-- Idiomas
INSERT IGNORE INTO skills (name, category, description) VALUES
('Inglés avanzado', 'Idiomas', 'Dominio del idioma inglés a nivel profesional'),
('Inglés técnico / profesional', 'Idiomas', 'Inglés aplicado a contextos técnicos y de ingeniería'),
('Español nativo', 'Idiomas', 'Lengua materna española'),
('Francés', 'Idiomas', 'Dominio del idioma francés'),
('Alemán', 'Idiomas', 'Dominio del idioma alemán'),
('Italiano', 'Idiomas', 'Dominio del idioma italiano'),
('Portugués', 'Idiomas', 'Dominio del idioma portugués');
