const express = require('express');
const { getPublishedSimulations } = require('../controllers/simulationController');

const router = express.Router();

/**
 * @route   GET /api/simulations
 * @desc    Get all published simulations
 * @access  Public
 */
router.get('/', getPublishedSimulations);

module.exports = router;

