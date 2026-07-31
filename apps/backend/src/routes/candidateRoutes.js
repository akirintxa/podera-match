const express = require('express');
const router = express.Router();
const candidateController = require('../controllers/candidateController');

router.get('/:candidateId/profile', candidateController.getProfile);
router.put('/:candidateId/profile', candidateController.updateProfile);

router.post('/:candidateId/education', candidateController.addEducation);
router.delete('/:candidateId/education/:educationId', candidateController.deleteEducation);

router.post('/:candidateId/experience', candidateController.addExperience);
router.delete('/:candidateId/experience/:experienceId', candidateController.deleteExperience);

router.post('/:candidateId/skills/toggle', candidateController.toggleSkill);

router.post('/:candidateId/apply/:jobId', candidateController.applyToJob);
router.get('/:candidateId/applications', candidateController.getApplications);

module.exports = router;
