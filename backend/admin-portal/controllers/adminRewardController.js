import Reward from '../models/Reward.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * @desc    Create new reward/medal
 * @route   POST /api/admin/rewards
 * @access  Private/Admin
 */
export const createReward = asyncHandler(async (req, res) => {
  const { name, description, xpRequirement, icon, color, isActive, type, rarity } = req.body;

  if (!name || !description || xpRequirement === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Name, description, and XP requirement are required',
    });
  }

  const reward = await Reward.create({
    name,
    description,
    xpRequirement: parseInt(xpRequirement),
    icon,
    color: color || '#3B82F6',
    isActive: isActive !== undefined ? isActive : true,
    type: type || 'medal',
    rarity: rarity || 'common',
  });

  res.status(201).json({
    success: true,
    message: 'Reward created successfully',
    data: reward,
  });
});

/**
 * @desc    Get all rewards
 * @route   GET /api/admin/rewards
 * @access  Private/Admin
 */
export const getAllRewards = asyncHandler(async (req, res) => {
  const { isActive, search, page = 1, limit = 20 } = req.query;

  const query = {};
  if (isActive !== undefined) query.isActive = isActive === 'true';
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const rewards = await Reward.find(query)
    .sort({ xpRequirement: 1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Reward.countDocuments(query);

  res.status(200).json({
    success: true,
    count: rewards.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: rewards,
  });
});

/**
 * @desc    Get single reward by ID
 * @route   GET /api/admin/rewards/:id
 * @access  Private/Admin
 */
export const getRewardById = asyncHandler(async (req, res) => {
  const reward = await Reward.findById(req.params.id);

  if (!reward) {
    return res.status(404).json({
      success: false,
      message: 'Reward not found',
    });
  }

  // Count users who unlocked this reward
  const usersUnlocked = await User.countDocuments({
    medals: { $in: [reward.name] },
  });

  res.status(200).json({
    success: true,
    data: {
      ...reward.toObject(),
      usersUnlocked,
    },
  });
});

/**
 * @desc    Update reward
 * @route   PATCH /api/admin/rewards/:id
 * @access  Private/Admin
 */
export const updateReward = asyncHandler(async (req, res) => {
  const { name, description, xpRequirement, icon, color, isActive, type, rarity } = req.body;

  const reward = await Reward.findById(req.params.id);

  if (!reward) {
    return res.status(404).json({
      success: false,
      message: 'Reward not found',
    });
  }

  if (name !== undefined) reward.name = name;
  if (description !== undefined) reward.description = description;
  if (xpRequirement !== undefined) reward.xpRequirement = parseInt(xpRequirement);
  if (icon !== undefined) reward.icon = icon;
  if (color !== undefined) reward.color = color;
  if (isActive !== undefined) reward.isActive = isActive;
  if (type !== undefined) reward.type = type;
  if (rarity !== undefined) reward.rarity = rarity;

  await reward.save();

  res.status(200).json({
    success: true,
    message: 'Reward updated successfully',
    data: reward,
  });
});

/**
 * @desc    Delete reward
 * @route   DELETE /api/admin/rewards/:id
 * @access  Private/Admin
 */
export const deleteReward = asyncHandler(async (req, res) => {
  const reward = await Reward.findById(req.params.id);

  if (!reward) {
    return res.status(404).json({
      success: false,
      message: 'Reward not found',
    });
  }

  await Reward.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Reward deleted successfully',
  });
});


