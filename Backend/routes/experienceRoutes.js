const express = require('express');
const router = express.Router();
const {
   getAllExperiences,
   getFeaturedExperiences,
   getExperienceById
} = require('../controllers/experienceController');
// GET /api/experiences
router.get('/', getAllExperiences);
// đặt '/featured' TRƯỚC '/:id' để không bị hiểu nhầm "featured" là id
router.get('/featured', getFeaturedExperiences);
// GET /api/experiences/:id
router.get('/:id', getExperienceById);
module.exports = router;
