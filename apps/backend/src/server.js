const express = require('express');
const cors = require('cors');
require('dotenv').config();

const certificateRoutes = require('./routes/certificateRoutes');
const jobRoutes = require('./routes/jobRoutes');
const companyRoutes = require('./routes/companyRoutes');
const candidateRoutes = require('./routes/candidateRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas de la API REST
app.use('/api/certificates', certificateRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/candidate', candidateRoutes);

// Healthcheck
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Servidor Podera Match Backend ejecutándose correctamente.' });
});

// Skills: devuelve todas las habilidades agrupadas por categoría
const db = require('./config/db');
app.get('/api/skills', async (req, res) => {
  try {
    const [skills] = await db.query(
      `SELECT id, name, category, description FROM skills ORDER BY category, name`
    );
    // Group by category
    const grouped = skills.reduce((acc, skill) => {
      const cat = skill.category || 'General';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push({ id: skill.id, name: skill.name, description: skill.description });
      return acc;
    }, {});
    return res.status(200).json({ success: true, data: skills, grouped });
  } catch (error) {
    console.error('Error fetching skills:', error);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Inicio del servidor HTTP
app.listen(PORT, () => {
  console.log(`================================================`);
  console.log(` Podera Match API iniciada en http://localhost:${PORT}`);
  console.log(`================================================`);
});
