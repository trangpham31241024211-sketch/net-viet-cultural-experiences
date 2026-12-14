
const express = require('express');
const router = express.Router();

const availabilityController = require('../controllers/availabilityController');

// GET /api/availability/experiences/:id?date=YYYY-MM-DD
router.get(
    '/experiences/:id',
    availabilityController.getExperienceAvailability
);

module.exports = router;
