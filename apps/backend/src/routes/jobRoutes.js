const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');

// Endpoint GET /api/jobs/search (Filtros de vacantes + match)
router.get('/search', jobController.searchJobs);

// Endpoint GET /api/candidates/search (Jerarquización de candidatos por empleo)
router.get('/candidates/search', jobController.searchCandidatesForJob);

module.exports = router;
