const express = require('express');
const { getPublishedResources } = require('../controllers/resourceController');

const router = express.Router();

/**
 * @route   GET /api/resources
 * @desc    Get all published resources
 * @access  Public
 */
router.get('/', getPublishedResources);

module.exports = router;

