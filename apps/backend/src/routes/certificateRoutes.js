const express = require('express');
const router = express.Router();
const certificateController = require('../controllers/certificateController');

// Endpoint POST /api/certificates/verify
router.post('/verify', certificateController.verifyCertificate);

module.exports = router;
