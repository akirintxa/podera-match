# 🛡️ Podera Match

> **Plataforma de Búsqueda de Empleo y Jerarquización de Talento Certificado por PoderaGroup**

Podera Match es un MVP de aplicación web full-stack diseñado para revolucionar el proceso de selección y reclutamiento laboral. Su diferencial central radica en la **integración directa con las certificaciones oficiales de PoderaGroup**, otorgando un sello de validación técnica a los candidatos y priorizándolos dinámicamente mediante un **algoritmo de matching ponderado** (+50% bonus de relevancia).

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
- **Frontend**: React 18, Vite, Lucide React (Iconografía), CSS Vanilla Moderno (Design System basado en Apple Human Interface Guidelines (HIG), tipografía SF System, controles segmentados, materiales translúcidos refinados y paleta de colores de sistema).
- **Backend**: Node.js, Express, `mysql2/promise` (Pool de conexiones con transacciones explícitas), `dotenv`, `cors`.
- **Base de Datos**: MySQL 8.0 con motor InnoDB y transacciones ACID.
- **DevOps & Infraestructura**: Docker & Docker Compose para el despliegue automático del motor de base de datos con inicialización DDL automática.

---

## 🗄️ Esquema de Base de Datos (`schema.sql`)

La arquitectura relacional abarca 11 tablas interconectadas:

1. **`roles`**: Definición de permisos (`Candidato`, `Empresa`, `Administrador`).
2. **`users`**: Cuentas del sistema con hash de contraseñas.
3. **`candidate_profiles`**: Información del postulante (Nombre, teléfono, ubicación, bio, titular).
4. **`company_profiles`**: Información corporativa de reclutadores (Razón social, RFC/NIF, industria, web).
5. **`skills`**: Catálogo general de habilidades técnicas y blandas.
6. **`courses`**: Cursos impartidos por PoderaGroup.
7. **`course_skills`**: Matriz de habilidades otorgadas por cada curso PoderaGroup.
8. **`certificates`**: Emisión de certificados únicos con hashes/códigos seguros (ej. `PODERA-CERT-2024-NODE-REACT-001`).
9. **`candidate_skills`**: Vínculo entre candidato y habilidades, con indicador transaccional `is_podera_verified` y referencia al certificado.
10. **`jobs`**: Publicación de ofertas laborales (Rango salarial, tipo de jornada, ubicación, estado).
11. **`job_skills`**: Requerimientos de habilidades por oferta con nivel de importancia (`importance_weight`).
12. **`applications`**: Postulaciones con registro del score de coincidencia en el momento de la aplicación.

---

## 🧠 Algoritmo de Matching Ponderado

El motor de búsqueda de empresas jerarquiza a los postulantes basándose en la siguiente fórmula:

$$\text{Match Score} = \sum \left( \text{Peso Skill} \times \begin{cases} 15.0 & \text{si es Podera Verified ★ (+50\% bonus)} \\ 10.0 & \text{si es habilidad normal} \\ 0 & \text{si no la posee} \end{cases} \right)$$

Esto garantiza que las empresas visualicen en los primeros lugares a los profesionales cuyo conocimiento técnico ha sido evaluado y respaldado oficialmente por los cursos de **PoderaGroup**.

---

## 🛠️ Estructura del Proyecto

```
podera-match/
├── apps/
│   ├── backend/                  # REST API Express
│   │   ├── src/
│   │   │   ├── config/
│   │   │   │   └── db.js         # Configuración del Pool MySQL
│   │   │   ├── controllers/
│   │   │   │   ├── certificateController.js # Validación de certificados con transacciones DB
│   │   │   │   └── jobController.js         # Búsqueda y algoritmo de jerarquización
│   │   │   ├── routes/
│   │   │   │   ├── certificateRoutes.js     # Endpoints de certificados
│   │   │   │   └── jobRoutes.js         # Endpoints de empleos y candidatos
│   │   │   └── server.js         # Servidor principal de Express
│   │   ├── package.json
│   │   └── .env
│   └── frontend/                 # Aplicación React + Vite
│       ├── src/
│       │   ├── components/
│       │   │   ├── CandidateRankingCard.jsx   # Tarjeta de ranking de postulantes para empresas
│       │   │   ├── CertificateVerifierModal.jsx # Modal interactivo de validación de certificados
│       │   │   ├── JobCard.jsx                # Tarjeta de oferta de empleo
│       │   │   └── SearchBar.jsx              # Barra de búsqueda con filtros PoderaGroup
│       │   ├── App.jsx                        # Layout y estado global de la aplicación
│       │   ├── index.css                      # Sistema de diseño UI/UX
│       │   └── main.jsx
│       ├── package.json
│       └── vite.config.js
├── database/
│   └── schema.sql                # DDL completo de MySQL y datos semilla
├── docker-compose.yml            # Orquestación de MySQL 8.0
└── README.md                     # Documentación general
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
> Esto iniciará un contenedor MySQL en el puerto `3306` y ejecutará automáticamente el script `database/schema.sql` para crear la base de datos y cargar los datos semilla.

### 3. Configurar e Iniciar el Backend
```bash
cd apps/backend
npm install
npm run dev
```
El servidor backend se iniciará en `http://localhost:5000`.

### 4. Configurar e Iniciar el Frontend
En otra terminal:
```bash
cd apps/frontend
npm install
npm run dev
```
La aplicación web se ejecutará en `http://localhost:5173`.

---

## 📡 Endpoints de la API REST

### 🎓 Certificados (`/api/certificates`)
- **`POST /api/certificates/verify`**: Valida un código de certificado único de PoderaGroup y asigna automáticamente las habilidades certificadas al perfil del candidato con el sello `is_podera_verified = true`.
  - **Body**: `{ "candidateProfileId": 1, "certificateCode": "PODERA-CERT-2024-NODE-REACT-001" }`

### 💼 Empleos y Jerarquización (`/api/jobs`)
- **`GET /api/jobs/search`**: Busca vacantes activas. Admite parámetros de consulta: `location`, `skills`, `poderaOnly`, `candidateId`.
- **`GET /api/jobs/candidates/search`**: Jerarquiza candidatos postulados para una vacante (`jobId`), calculando el *Match Score Ponderado PoderaGroup*.

### 🏥 Healthcheck
- **`GET /api/health`**: Estado del servicio backend.

---

## 📋 Códigos de Certificados de Prueba

Puedes probar el flujo de validación en la plataforma utilizando los códigos Semilla precargados:
- `PODERA-CERT-2024-NODE-REACT-001` (Cursos de Especialización Full-Stack)
- `PODERA-CERT-2024-DEV-002`

---

## 🎨 Características de la Interfaz

- **Vista Candidatos**: Búsqueda interactiva de empleo con opción de filtrado rápido para vacantes que valoran la certificación Podera.
- **Vista Reclutador / Empresa**: Tablero de jerarquización donde los candidatos con certificaciones validadas resaltan con insignias relucientes y scores de match superiores.
- **Verificador en Tiempo Real**: Modal integrado para validar certificados oficiales en segundos.
