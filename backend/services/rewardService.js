const UserPoints = require('../models/UserPoints');
const UserReward = require('../models/UserReward');
const Reward = require('../models/Reward');

/**
 * Award points to a user
 * Generic helper function for awarding points automatically
 * @param {String} userId - User ID
 * @param {Number} points - Points to award
 * @param {String} source - Source of reward (referral, quiz, upload, admin-manual, etc.)
 * @param {Object} metadata - Optional metadata (title, description, category, rewardId, etc.)
 * @returns {Promise<Object>} Updated user points
 */
const awardPoints = async (userId, points, source, metadata = {}) => {
  try {
    // Validate inputs
    if (!userId) {
      throw new Error('User ID is required');
    }
    if (!points || points <= 0) {
      throw new Error('Points must be a positive number');
    }
    if (!source) {
      throw new Error('Source is required');
    }

    // Get or create UserPoints document
    let userPoints = await UserPoints.findOne({ userId });
    if (!userPoints) {
      userPoints = await UserPoints.create({
        userId,
        totalPoints: 0,
      });
    }

    // Add points
    userPoints.totalPoints += points;
    await userPoints.save();

    // Create UserReward record
    const userReward = await UserReward.create({
      userId,
      rewardId: metadata.rewardId || null,
      type: 'earn',
      points,
      status: 'completed',
      source,
      title: metadata.title || `Earned ${points} points`,
      description: metadata.description || `Points earned from ${source}`,
      category: metadata.category || source === 'admin-manual' ? 'manual' : source,
      metadata: metadata.metadata || {},
    });

    return {
      success: true,
      totalPoints: userPoints.totalPoints,
      userReward,
    };
  } catch (error) {
    console.error('Error awarding points:', error);
    throw error;
  }
};

/**
 * Deduct points from a user
 * Used when redeeming rewards
 * @param {String} userId - User ID
 * @param {Number} points - Points to deduct
 * @param {String} rewardId - Reward ID being redeemed
 * @param {Object} rewardInfo - Reward information (title, description, category)
 * @returns {Promise<Object>} Updated user points
 */
const deductPoints = async (userId, points, rewardId, rewardInfo) => {
  try {
    // Validate inputs
    if (!userId) {
      throw new Error('User ID is required');
    }
    if (!points || points <= 0) {
      throw new Error('Points must be a positive number');
    }

    // Get UserPoints document
    let userPoints = await UserPoints.findOne({ userId });
    if (!userPoints) {
      userPoints = await UserPoints.create({
        userId,
        totalPoints: 0,
      });
    }

    // Check if user has enough points
    if (userPoints.totalPoints < points) {
      throw new Error('Insufficient points');
    }

    // Deduct points
    userPoints.totalPoints -= points;
    await userPoints.save();

    // Create UserReward record for redemption
    const userReward = await UserReward.create({
      userId,
      rewardId,
      type: 'redeem',
      points: -points, // Negative to indicate deduction
      status: 'completed',
      source: 'redeem',
      title: rewardInfo.title || 'Reward Redeemed',
      description: rewardInfo.description || '',
      category: rewardInfo.category || 'other',
      metadata: { rewardId },
    });

    return {
      success: true,
      totalPoints: userPoints.totalPoints,
      userReward,
    };
  } catch (error) {
    console.error('Error deducting points:', error);
    throw error;
  }
};

/**
 * Auto-reward: Referral
 * Award points when user refers someone
 * @param {String} userId - User ID who made the referral
 * @param {Object} metadata - Optional metadata
 */
const awardReferralPoints = async (userId, metadata = {}) => {
  const defaultPoints = 100; // Default referral points
  return await awardPoints(userId, metadata.points || defaultPoints, 'referral', {
    title: metadata.title || 'Referral Reward',
    description: metadata.description || 'Points earned for referring a friend',
    category: 'referral',
    ...metadata,
  });
};

/**
 * Auto-reward: Document Upload
 * Award points when user uploads a document
 * @param {String} userId - User ID who uploaded the document
 * @param {Object} metadata - Optional metadata (documentType, fileName, etc.)
 */
const awardUploadPoints = async (userId, metadata = {}) => {
  const defaultPoints = 50; // Default upload points
  return await awardPoints(userId, metadata.points || defaultPoints, 'upload', {
    title: metadata.title || 'Document Upload Reward',
    description: metadata.description || `Points earned for uploading ${metadata.documentType || 'a document'}`,
    category: 'upload',
    ...metadata,
  });
};

/**
 * Auto-reward: Quiz Completion
 * Award points when user completes a quiz
 * @param {String} userId - User ID who completed the quiz
 * @param {Object} metadata - Optional metadata (quizId, score, etc.)
 */
const awardQuizPoints = async (userId, metadata = {}) => {
  // Calculate points based on score if provided
  let points = metadata.points || 25; // Default quiz points
  if (metadata.score !== undefined) {
    // Award more points for higher scores
    points = Math.floor((metadata.score / 100) * 50); // Up to 50 points based on score
  }

  return await awardPoints(userId, points, 'quiz', {
    title: metadata.title || 'Quiz Completion Reward',
    description: metadata.description || `Points earned for completing a quiz${metadata.score ? ` (Score: ${metadata.score}%)` : ''}`,
    category: 'quiz',
    ...metadata,
  });
};

module.exports = {
  awardPoints,
  deductPoints,
  awardReferralPoints,
  awardUploadPoints,
  awardQuizPoints,
};

