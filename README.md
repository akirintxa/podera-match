# 🛡️ Podera Match

> **Plataforma de Búsqueda de Empleo y Jerarquización de Talento Certificado por PoderaGroup**

Podera Match es una plataforma web full-stack diseñada para revolucionar el proceso de selección y reclutamiento laboral. Su diferencial central radica en la **integración directa con las certificaciones oficiales de PoderaGroup**, otorgando un sello de validación técnica a los candidatos y priorizándolos dinámicamente mediante un **algoritmo de matching ponderado** (+50% bonus de relevancia).

---

## 🚀 Arquitectura y Tecnologías

El proyecto está estructurado como un **Monorepo** modular compuesto por tres pilares principales:

```
                  ┌─────────────────────────────────┐
                  │       Frontend (Vite + React)   │
                  │   UI Glassmorphism & Modales    │
                  └────────────────┬────────────────┘
                                   │  HTTP / REST API
                                   ▼
                  ┌─────────────────────────────────┐
                  │      Backend (Node.js + Express)│
                  │   Algoritmos Match & Transacc.  │
                  └────────────────┬────────────────┘
                                   │  SQL Pool (mysql2)
                                   ▼
                  ┌─────────────────────────────────┐
                  │      Database (MySQL 8.0 Docker)│
                  │   Esquema Relacional (11 Tables)│
                  └─────────────────────────────────┘
```

### Stack Tecnológico:
- **Frontend**: React 18, Vite, Lucide React (Iconografía limpia de diseño profesional), CSS Vanilla Moderno (Design System basado en Apple Human Interface Guidelines, tipografía SF System, materiales translúcidos refinados y paleta de colores adaptable).
- **Backend**: Node.js, Express, `mysql2/promise` (Pool de conexiones con transacciones explícitas), `dotenv`, `cors`.
- **Base de Datos**: MySQL 8.0 en Docker con motor InnoDB y transacciones ACID.
- **DevOps & Infraestructura**: Docker & Docker Compose para el despliegue automático del motor de base de datos con scripts DDL y semillas automáticas.

---

## 🗄️ Esquema de Base de Datos (`schema.sql`)

La arquitectura relacional abarca 11 tablas interconectadas:

1. **`roles`**: Definición de permisos (`Candidato`, `Empresa`, `Administrador`).
2. **`users`**: Cuentas del sistema.
3. **`candidate_profiles`**: Información del postulante (Nombre, email, teléfono, ubicación/código postal, bio, titular, estudios, hobbies).
4. **`company_profiles`**: Información corporativa de reclutadores (Razón social, industria, ubicación).
5. **`skills`**: Catálogo general de habilidades técnicas, blandas e idiomas.
6. **`courses`**: Cursos impartidos por PoderaGroup.
7. **`course_skills`**: Matriz de habilidades otorgadas por cada curso PoderaGroup.
8. **`certificates`**: Emisión de certificados únicos con hashes/códigos seguros (ej. `PODERA-CERT-2024-NODE-REACT-001`).
9. **`candidate_skills`**: Vínculo transaccional entre candidato y habilidades con el indicador `is_podera_verified`.
10. **`jobs`**: Publicación de ofertas laborales (Título, descripción, rango salarial, `show_salary`, tipo de jornada, ubicación, código postal, estado `active`/`draft`/`closed`).
11. **`job_skills`**: Requerimientos de habilidades por oferta con nivel de importancia (`importance_weight`).
12. **`applications`**: Postulaciones activas con registro del estado (`pending`, `reviewing`, `accepted`, `rejected`) y métricas de coincidencia de skills.

---

## 🧠 Algoritmo de Matching Ponderado & Coincidencia Relativa

El motor de búsqueda jerarquiza a los postulantes basándose en dos métricas fundamentales:

1. **Fórmula de Puntaje Ponderado:**
   $$\text{Match Score} = \sum \left( \text{Peso Skill} \times \begin{cases} 15.0 & \text{si es Podera Verified ★ (+50\% bonus)} \\ 10.0 & \text{si es habilidad normal} \\ 0 & \text{si no la posee} \end{cases} \right)$$

2. **Coincidencia Relativa de Skills Buscados:**
   - Muestra a la empresa el número exacto de habilidades que cumple el candidato sobre el total solicitado en la oferta (ej: **3/5 Skills (60%)**), priorizando perfiles que coincidan al menos en un requerimiento y destacando coincidencia geográfica y certificaciones oficiales.

---

## 🛠️ Estructura del Proyecto

```
podera-match/
├── apps/
│   ├── backend/                  # REST API Express (Puerto 5001)
│   │   ├── src/
│   │   │   ├── config/
│   │   │   │   └── db.js         # Configuración del Pool MySQL
│   │   │   ├── controllers/
│   │   │   │   ├── candidateController.js   # Perfil candidato, postulaciones y experiencia
│   │   │   │   ├── certificateController.js # Validación de certificados con transacciones DB
│   │   │   │   ├── companyController.js     # Creación/edición vacantes, visibilidad salario y postulados
│   │   │   │   └── jobController.js         # Búsqueda pública, enmascaramiento y jerarquización
│   │   │   ├── routes/
│   │   │   │   ├── candidateRoutes.js       # Endpoints de candidato
│   │   │   │   ├── certificateRoutes.js     # Endpoints de certificados
│   │   │   │   ├── companyRoutes.js         # Endpoints de reclutadores
│   │   │   │   └── jobRoutes.js             # Endpoints de empleos públicos
│   │   │   └── server.js         # Servidor principal de Express
│   │   ├── package.json
│   │   └── .env
│   └── frontend/                 # Aplicación React + Vite (Puerto 5173)
│       ├── src/
│       │   ├── components/
│       │   │   ├── CandidateDetailModal.jsx   # Expediente modal completo de candidato
│       │   │   ├── CandidateRankingCard.jsx   # Tarjeta de candidato jerarquizado
│       │   │   ├── CertificateVerifierModal.jsx # Modal de validación de certificado Podera
│       │   │   ├── CompanyHeader.jsx          # Encabezado reutilizable para empresas
│       │   │   ├── JobCard.jsx                # Tarjeta de vacante con estatus y salario a convenir
│       │   │   ├── JobDetailModal.jsx         # Modal de detalle de oferta para candidatos
│       │   │   └── SearchBar.jsx              # Barra de búsqueda con filtros avanzados
│       │   ├── pages/
│       │   │   ├── ApplicantsList.jsx         # Gestión y ordenamiento de postulantes por vacante
│       │   │   ├── CandidateApplications.jsx  # Historial y seguimiento de postulaciones de candidato
│       │   │   ├── CandidateProfile.jsx       # Mi Perfil (Email, zona postal, habilidades, estudios)
│       │   │   ├── CandidateSearch.jsx        # Búsqueda de talento pre-filtrado por vacante
│       │   │   ├── CompanyDashboard.jsx       # Panel de vacantes con filtros por estatus
│       │   │   ├── JobEditorForm.jsx          # Creador/Editor de vacante con control salarial
│       │   │   └── JobSearchPortal.jsx        # Portal de empleos para candidatos
│       │   ├── App.jsx                        # Layout principal y enrutamiento
│       │   ├── index.css                      # Design system global y temas
│       │   └── main.jsx
│       ├── package.json
│       └── vite.config.js
├── database/
│   ├── schema.sql                # DDL completo de MySQL
│   └── seeds/                    # Datos de prueba (Skills, Candidatos Semilla)
├── docker-compose.yml            # Orquestación de MySQL 8.0
├── .gitignore                    # Exclusiones de Git
└── README.md                     # Documentación oficial
```

---

## ⚡ Guía de Instalación y Ejecución

### 1. Requisitos Previos
- **Node.js** (v18 o superior)
- **Docker** y **Docker Compose**

### 2. Iniciar la Base de Datos (MySQL en Docker)
Desde la raíz del proyecto, ejecuta:
```bash
docker-compose up -d
```
> Esto iniciará el contenedor MySQL en el puerto `3306` e importará automáticamente `schema.sql` y las semillas de prueba.

### 3. Iniciar el Backend
```bash
cd apps/backend
npm install
npm run dev
```
El servidor backend se ejecutará en **`http://localhost:5001`**.

### 4. Iniciar el Frontend
En otra terminal:
```bash
cd apps/frontend
npm install
npm run dev
```
La aplicación se ejecutará en **`http://localhost:5173`**.

---

## 📡 Endpoints Destacados de la API REST

### 🎓 Certificados (`/api/certificates`)
- **`POST /api/certificates/verify`**: Valida un código de certificado oficial y asigna automáticamente las habilidades certificadas al candidato (`is_podera_verified = true`).

### 💼 Vacantes & Jerarquización (`/api/jobs`)
- **`GET /api/jobs/search`**: Búsqueda pública de empleos con soporte de enmascaramiento salarial si `show_salary = false`.
- **`GET /api/candidates/search`**: Búsqueda de talentos por vacante con cálculo de coincidencia de skills (`matched_filter_skills`).

### 🏢 Reclutadores / Empresas (`/api/company/:companyId`)
- **`GET /api/company/:companyId/jobs`**: Lista de vacantes creadas por la empresa.
- **`POST /api/company/:companyId/jobs`**: Crear nueva vacante (Título, descripción, estatus `active`/`draft`/`closed`, `show_salary`).
- **`PUT /api/company/:companyId/jobs/:jobId`**: Modificar vacante existente.

### 👤 Candidatos (`/api/candidate/:candidateId`)
- **`GET /api/candidate/:candidateId/profile`**: Consultar expediente del candidato (Email, zona postal, experiencia, educación).
- **`GET /api/candidate/:candidateId/applications`**: Consultar postulaciones del candidato con estados en tiempo real.

---

## 📋 Códigos de Prueba de Certificados Podera

Prueba el flujo de validación en la sección de candidatos con los siguientes códigos precargados:
- `PODERA-CERT-2024-NODE-REACT-001`
- `PODERA-CERT-2024-DEV-002`

---

## ✨ Características de la Interfaz & UI/UX

- **Diseño Pulido y Profesional**: Estética limpia sin emoticonos informales, basada en insignias cromáticas de sistema (Verde para Activas/Aceptado, Ámbar para Borrador/En Revisión, Rojo para Cerradas/Rechazado).
- **Privacidad Salarial Configurable**: Las empresas pueden decidir si exponer el rango de precios ofrecido o mantenerlo como "Salario a convenir" con enmascaramiento seguro a nivel de API HTTP.
- **Búsqueda de Talento Pre-Filtrada**: Al presionar "Buscar Talentos" dentro de una vacante, el buscador se autocompleta con las habilidades exigidas y la ubicación de la oferta para evaluar candidatos al instante.
- **Visualizador Modal de Oferta y Candidato**: Expediente detallado interactivo para revisar trayectorias académicas, laborales y descripciones del puesto.
