import User from '../models/User.js';
import UserProgress from '../models/UserProgress.js';
import asyncHandler from '../utils/asyncHandler.js';
import bcrypt from 'bcryptjs';

/**
 * @desc    Create new user
 * @route   POST /api/admin/users
 * @access  Private/Admin
 */
export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, subscription, status, role } = req.body;

  // Validation
  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, and password are required',
    });
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: 'User with this email already exists',
    });
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create user
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    subscription: subscription || 'free',
    status: status || 'active',
    role: role || 'user',
  });

  // Remove password from response
  const userResponse = user.toObject();
  delete userResponse.password;

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: userResponse,
  });
});

/**
 * @desc    Get all users with filters
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    subscription,
    xpFilter,
    page = 1,
    limit = 20,
  } = req.query;

  // Build query
  const query = { isDeleted: false };

  // Search filter
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  // Status filter
  if (status && status !== 'all') {
    query.status = status;
  }

  // Subscription filter
  if (subscription && subscription !== 'all') {
    query.subscription = subscription;
  }

  // XP filter
  if (xpFilter) {
    if (xpFilter === 'high') {
      query.xp = { $gte: 2000 };
    } else if (xpFilter === 'medium') {
      query.xp = { $gte: 1000, $lt: 2000 };
    } else if (xpFilter === 'low') {
      query.xp = { $lt: 1000 };
    }
  }

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await User.countDocuments(query);

  res.status(200).json({
    success: true,
    count: users.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: users,
  });
});

/**
 * @desc    Get single user by ID
 * @route   GET /api/admin/users/:id
 * @access  Private/Admin
 */
export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user || user.isDeleted) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  res.status(200).json({
    success: true,
    data: user,
  });
});

/**
 * @desc    Update user
 * @route   PATCH /api/admin/users/:id
 * @access  Private/Admin
 */
export const updateUser = asyncHandler(async (req, res) => {
  const { name, email, xp, streak, medals, subscription, status } = req.body;

  const user = await User.findById(req.params.id);

  if (!user || user.isDeleted) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  // Update fields
  if (name !== undefined) user.name = name;
  if (email !== undefined) user.email = email;
  if (xp !== undefined) user.xp = parseInt(xp);
  if (streak !== undefined) user.streak = parseInt(streak);
  if (medals !== undefined) user.medals = medals;
  if (subscription !== undefined) user.subscription = subscription;
  if (status !== undefined) user.status = status;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: user,
  });
});

/**
 * @desc    Delete user (soft delete)
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user || user.isDeleted) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  // Soft delete
  user.isDeleted = true;
  user.deletedAt = new Date();
  await user.save();

  res.status(200).json({
    success: true,
    message: 'User deleted successfully',
  });
});

/**
 * @desc    Reset user streak
 * @route   PATCH /api/admin/users/:id/reset-streak
 * @access  Private/Admin
 */
export const resetStreak = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user || user.isDeleted) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  user.streak = 0;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'User streak reset successfully',
    data: user,
  });
});

/**
 * @desc    Reset user XP
 * @route   PATCH /api/admin/users/:id/reset-xp
 * @access  Private/Admin
 */
export const resetXP = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user || user.isDeleted) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  user.xp = 0;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'User XP reset successfully',
    data: user,
  });
});

/**
 * @desc    Get user progress/quiz history
 * @route   GET /api/admin/users/:id/progress
 * @access  Private/Admin
 */
export const getUserProgress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user || user.isDeleted) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  const progress = await UserProgress.find({ userId: req.params.id })
    .populate('quizId', 'title category')
    .sort({ createdAt: -1 })
    .limit(50);

  res.status(200).json({
    success: true,
    count: progress.length,
    data: progress,
  });
});

/**
 * @desc    Assign XP to user
 * @route   PATCH /api/admin/users/:id/xp
 * @access  Private/Admin
 */
export const assignXP = asyncHandler(async (req, res) => {
  const { amount, action } = req.body; // action: 'add' or 'set'

  if (!amount || amount < 0) {
    return res.status(400).json({
      success: false,
      message: 'Valid XP amount is required',
    });
  }

  const user = await User.findById(req.params.id);

  if (!user || user.isDeleted) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  if (action === 'set') {
    user.xp = parseInt(amount);
  } else {
    user.xp += parseInt(amount);
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: `XP ${action === 'set' ? 'set' : 'added'} successfully`,
    data: {
      userId: user._id,
      xp: user.xp,
      amount: parseInt(amount),
    },
  });
});

