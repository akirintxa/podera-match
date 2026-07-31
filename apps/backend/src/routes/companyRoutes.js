const express = require('express');
const router = express.Router({ mergeParams: true });
const companyController = require('../controllers/companyController');

// All routes are prefixed with /api/company/:companyId
// (companyId will be part of params if set up carefully, or we pass it in the route definition)
// Actually we'll mount it at /api/company in server.js
// so routes will be /:companyId/jobs

router.get('/:companyId/jobs', companyController.getJobs);
router.post('/:companyId/jobs', companyController.createJob);
router.get('/:companyId/jobs/:jobId', companyController.getJobById);
router.put('/:companyId/jobs/:jobId', companyController.updateJob);
router.delete('/:companyId/jobs/:jobId', companyController.deleteJob);

router.get('/:companyId/jobs/:jobId/applications', companyController.getJobApplications);
router.put('/:companyId/applications/:appId', companyController.updateApplicationStatus);

// Candidate search for companies
router.get('/:companyId/candidates/search', companyController.searchCandidates);

module.exports = router;
