const asyncHandler = require('../middleware/asyncHandler');
const UserPoints = require('../models/UserPoints');
const UserReward = require('../models/UserReward');
const Reward = require('../models/Reward');
const { awardPoints, deductPoints } = require('../services/rewardService');

/**
 * @desc    Get user total reward points
 * @route   GET /api/rewards/user/:userId
 * @access  Public (or Protected based on your auth requirements)
 */
const getUserRewardPoints = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({
      success: false,
      message: 'User ID is required',
    });
  }

  // Get or create UserPoints document
  let userPoints = await UserPoints.findOne({ userId });
  if (!userPoints) {
    // Create with 0 points if doesn't exist
    userPoints = await UserPoints.create({
      userId,
      totalPoints: 0,
    });
  }

  res.status(200).json({
    success: true,
    data: {
      totalPoints: userPoints.totalPoints,
      userId: userPoints.userId,
    },
  });
});

/**
 * @desc    Get user reward history
 * @route   GET /api/rewards/history/:userId
 * @access  Public (or Protected)
 */
const getRewardHistory = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { page = 1, limit = 50, category, source, type } = req.query;

  if (!userId) {
    return res.status(400).json({
      success: false,
      message: 'User ID is required',
    });
  }

  // Build query
  const query = { userId };
  if (category) query.category = category;
  if (source) query.source = source;
  if (type) query.type = type;

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Fetch reward history with pagination
  const history = await UserReward.find(query)
    .populate('rewardId', 'title description category pointsRequired')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .lean();

  // Get total count for pagination
  const total = await UserReward.countDocuments(query);

  // Format response
  const formattedHistory = history.map((item) => ({
    _id: item._id,
    id: item._id.toString(),
    userId: item.userId,
    rewardId: item.rewardId?._id || item.rewardId,
    type: item.type,
    points: item.points,
    pointsEarned: item.type === 'earn' ? item.points : 0,
    status: item.status,
    source: item.source,
    category: item.category || item.source,
    title: item.title,
    description: item.description,
    dateEarned: item.createdAt,
    date: item.createdAt,
    createdAt: item.createdAt,
    metadata: item.metadata,
  }));

  res.status(200).json({
    success: true,
    data: formattedHistory,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit)),
    },
  });
});

/**
 * @desc    Get redeemable rewards
 * @route   GET /api/rewards/redeemable
 * @access  Public
 */
const getRedeemableRewards = asyncHandler(async (req, res) => {
  const { category } = req.query;

  // Build query - only rewards with pointsRequired
  const query = {
    pointsRequired: { $exists: true, $ne: null, $gt: 0 },
  };

  if (category) {
    query.category = category;
  }

  const rewards = await Reward.find(query).sort({ pointsRequired: 1 }).lean();

  // Format response
  const formattedRewards = rewards.map((reward) => ({
    _id: reward._id,
    id: reward._id.toString(),
    title: reward.title,
    rewardTitle: reward.title,
    description: reward.description,
    rewardDescription: reward.description,
    category: reward.category,
    requiredPoints: reward.pointsRequired,
    points: reward.pointsRequired,
    createdAt: reward.createdAt,
    updatedAt: reward.updatedAt,
  }));

  res.status(200).json({
    success: true,
    data: formattedRewards,
  });
});

/**
 * @desc    Redeem a reward
 * @route   POST /api/rewards/redeem/:rewardId
 * @access  Public (or Protected)
 */
const redeemReward = asyncHandler(async (req, res) => {
  const { rewardId } = req.params;
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({
      success: false,
      message: 'User ID is required',
    });
  }

  if (!rewardId) {
    return res.status(400).json({
      success: false,
      message: 'Reward ID is required',
    });
  }

  // Find the reward
  const reward = await Reward.findById(rewardId);
  if (!reward) {
    return res.status(404).json({
      success: false,
      message: 'Reward not found',
    });
  }

  // Check if reward is redeemable
  if (!reward.pointsRequired || reward.pointsRequired <= 0) {
    return res.status(400).json({
      success: false,
      message: 'This reward is not redeemable',
    });
  }

  // Get user points
  let userPoints = await UserPoints.findOne({ userId });
  if (!userPoints) {
    userPoints = await UserPoints.create({
      userId,
      totalPoints: 0,
    });
  }

  // Check if user has enough points
  if (userPoints.totalPoints < reward.pointsRequired) {
    return res.status(400).json({
      success: false,
      message: `Insufficient points. You have ${userPoints.totalPoints} points, but need ${reward.pointsRequired} points.`,
    });
  }

  // Deduct points and create redemption record
  const result = await deductPoints(userId, reward.pointsRequired, rewardId, {
    title: reward.title,
    description: reward.description,
    category: reward.category,
  });

  res.status(200).json({
    success: true,
    message: `Successfully redeemed "${reward.title}"`,
    data: {
      reward: {
        _id: reward._id,
        title: reward.title,
        description: reward.description,
        category: reward.category,
        pointsRequired: reward.pointsRequired,
      },
      remainingPoints: result.totalPoints,
      transaction: result.userReward,
    },
  });
});

/**
 * @desc    Admin manual reward assignment
 * @route   POST /api/rewards/manual
 * @access  Public (or Protected/Admin)
 */
const assignManualReward = asyncHandler(async (req, res) => {
  const { userId, points, title, source, description, category, metadata } = req.body;

  // Validate inputs
  if (!userId) {
    return res.status(400).json({
      success: false,
      message: 'User ID is required',
    });
  }

  if (!points || points <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Points must be a positive number',
    });
  }

  if (!title) {
    return res.status(400).json({
      success: false,
      message: 'Title is required',
    });
  }

  // Award points
  const result = await awardPoints(userId, points, source || 'admin-manual', {
    title,
    description: description || `Manual reward: ${title}`,
    category: category || 'manual',
    metadata: metadata || {},
  });

  res.status(200).json({
    success: true,
    message: `Successfully awarded ${points} points to user`,
    data: {
      totalPoints: result.totalPoints,
      transaction: result.userReward,
    },
  });
});

/**
 * @desc    Test endpoint: Add points
 * @route   POST /api/rewards/test/addpoints
 * @access  Public (for testing)
 */
const testAddPoints = asyncHandler(async (req, res) => {
  const { userId, points = 100, source = 'test', title = 'Test Reward' } = req.body;

  if (!userId) {
    return res.status(400).json({
      success: false,
      message: 'User ID is required',
    });
  }

  const result = await awardPoints(userId, points, source, {
    title,
    description: 'Test reward points',
    category: 'other',
  });

  res.status(200).json({
    success: true,
    message: `Added ${points} test points`,
    data: result,
  });
});

/**
 * @desc    Test endpoint: Reset user points
 * @route   POST /api/rewards/test/reset
 * @access  Public (for testing)
 */
const testResetPoints = asyncHandler(async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({
      success: false,
      message: 'User ID is required',
    });
  }

  // Reset UserPoints
  await UserPoints.findOneAndUpdate(
    { userId },
    { totalPoints: 0 },
    { upsert: true, new: true }
  );

  // Optionally delete all UserReward records for this user
  // await UserReward.deleteMany({ userId });

  res.status(200).json({
    success: true,
    message: 'User points reset successfully',
  });
});

module.exports = {
  getUserRewardPoints,
  getRewardHistory,
  getRedeemableRewards,
  redeemReward,
  assignManualReward,
  testAddPoints,
  testResetPoints,
};

