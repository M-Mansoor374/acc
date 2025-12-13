const express = require('express');
const {
  getProfile,
  updateProfile,
  addXP,
  updateMedals,
  getMyProfile,
  uploadAvatar,
} = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

const router = express.Router();

// All routes are protected with JWT authentication

/**
 * @route   GET /api/profile/me
 * @desc    Get current user's profile
 * @access  Private
 */
router.get('/me', protect, getMyProfile);

/**
 * @route   GET /api/profile/:userId
 * @desc    Get user profile by userId
 * @access  Private
 */
router.get('/:userId', protect, getProfile);

/**
 * @route   PUT /api/profile/update
 * @desc    Update user profile
 * @access  Private
 */
router.put('/update', protect, updateProfile);

/**
 * @route   PATCH /api/profile/xp
 * @desc    Add XP to user profile
 * @access  Private
 */
router.patch('/xp', protect, addXP);

/**
 * @route   PATCH /api/profile/medals
 * @desc    Update medals (add or remove)
 * @access  Private
 */
router.patch('/medals', protect, updateMedals);

/**
 * @route   POST /api/profile/avatar
 * @desc    Upload avatar image
 * @access  Private
 */
router.post('/avatar', protect, upload.single('avatar'), uploadAvatar);

module.exports = router;

