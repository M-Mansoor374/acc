const express = require('express');
const {
  getUserRewardPoints,
  getRewardHistory,
  getRedeemableRewards,
  redeemReward,
  assignManualReward,
  testAddPoints,
  testResetPoints,
} = require('../controllers/rewardController');
// const { protect } = require('../middleware/authMiddleware'); // Uncomment if you want to protect routes

const router = express.Router();

/**
 * @route   GET /api/rewards/user/:userId
 * @desc    Get user total reward points
 * @access  Public (or Protected)
 */
router.get('/user/:userId', getUserRewardPoints);

/**
 * @route   GET /api/rewards/history/:userId
 * @desc    Get user reward history
 * @access  Public (or Protected)
 */
router.get('/history/:userId', getRewardHistory);

/**
 * @route   GET /api/rewards/redeemable
 * @desc    Get redeemable rewards
 * @access  Public
 */
router.get('/redeemable', getRedeemableRewards);

/**
 * @route   POST /api/rewards/redeem/:rewardId
 * @desc    Redeem a reward
 * @access  Public (or Protected)
 */
router.post('/redeem/:rewardId', redeemReward);

/**
 * @route   POST /api/rewards/manual
 * @desc    Admin manual reward assignment
 * @access  Public (or Protected/Admin)
 */
router.post('/manual', assignManualReward);

/**
 * Test endpoints (for Postman/testing)
 */
router.post('/test/addpoints', testAddPoints);
router.post('/test/reset', testResetPoints);

module.exports = router;

