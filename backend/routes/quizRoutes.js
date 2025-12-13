const express = require('express');
const { getPublishedQuestions } = require('../controllers/quizController');
// const { protect } = require('../middleware/authMiddleware'); // Uncomment if you want auth required

const router = express.Router();

/**
 * @route   GET /api/quiz/questions
 * @desc    Get all published quiz questions
 * @access  Public (or Private if auth is required)
 */
router.get('/questions', getPublishedQuestions);

module.exports = router;

