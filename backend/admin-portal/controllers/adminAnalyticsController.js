import User from '../models/User.js';
import Quiz from '../models/Quiz.js';
import UserProgress from '../models/UserProgress.js';
import Reward from '../models/Reward.js';
import Resource from '../models/Resource.js';
import asyncHandler from '../utils/asyncHandler.js';
import mongoose from 'mongoose';

/**
 * @desc    Get overview analytics
 * @route   GET /api/admin/analytics/overview
 * @access  Private/Admin
 */
export const getOverviewAnalytics = asyncHandler(async (req, res) => {
  const now = new Date();
  const today = new Date(now.setHours(0, 0, 0, 0));
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Total users
  const totalUsers = await User.countDocuments({ isDeleted: false });

  // Active users today
  const activeUsersToday = await User.countDocuments({
    isDeleted: false,
    lastActive: { $gte: today },
  });

  // Active users this week
  const activeUsersWeek = await User.countDocuments({
    isDeleted: false,
    lastActive: { $gte: weekAgo },
  });

  // Active users this month
  const activeUsersMonth = await User.countDocuments({
    isDeleted: false,
    lastActive: { $gte: monthAgo },
  });

  // Premium subscribers
  const premiumSubscribers = await User.countDocuments({
    isDeleted: false,
    subscription: 'premium',
  });

  // Total quizzes taken
  const totalQuizzesTaken = await UserProgress.countDocuments();

  // Total simulations done (placeholder - adjust based on your simulation model)
  const totalSimulationsDone = 0; // TODO: Count from simulation model

  // Active streak users
  const activeStreakUsers = await User.countDocuments({
    isDeleted: false,
    streak: { $gt: 0 },
  });

  // Average XP
  const avgXPResult = await User.aggregate([
    { $match: { isDeleted: false } },
    { $group: { _id: null, avgXP: { $avg: '$xp' } } },
  ]);
  const avgXP = avgXPResult[0]?.avgXP || 0;

  // Weekly growth
  const usersLastWeek = await User.countDocuments({
    isDeleted: false,
    createdAt: { $gte: weekAgo, $lt: today },
  });
  const usersPreviousWeek = await User.countDocuments({
    isDeleted: false,
    createdAt: { $gte: new Date(weekAgo.getTime() - 7 * 24 * 60 * 60 * 1000), $lt: weekAgo },
  });
  const weeklyGrowth = usersPreviousWeek > 0
    ? ((usersLastWeek - usersPreviousWeek) / usersPreviousWeek) * 100
    : 0;

  // Monthly growth
  const usersLastMonth = await User.countDocuments({
    isDeleted: false,
    createdAt: { $gte: monthAgo, $lt: today },
  });
  const usersPreviousMonth = await User.countDocuments({
    isDeleted: false,
    createdAt: { $gte: new Date(monthAgo.getTime() - 30 * 24 * 60 * 60 * 1000), $lt: monthAgo },
  });
  const monthlyGrowth = usersPreviousMonth > 0
    ? ((usersLastMonth - usersPreviousMonth) / usersPreviousMonth) * 100
    : 0;

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      activeUsersToday,
      activeUsersWeek,
      activeUsersMonth,
      premiumSubscribers,
      totalQuizzesTaken,
      totalSimulationsDone,
      activeStreakUsers,
      avgXP: Math.round(avgXP),
      weeklyGrowth: Math.round(weeklyGrowth * 10) / 10,
      monthlyGrowth: Math.round(monthlyGrowth * 10) / 10,
    },
  });
});

/**
 * @desc    Get quiz analytics
 * @route   GET /api/admin/analytics/quizzes
 * @access  Private/Admin
 */
export const getQuizAnalytics = asyncHandler(async (req, res) => {
  // Total quizzes
  const totalQuizzes = await Quiz.countDocuments();

  // Published quizzes
  const publishedQuizzes = await Quiz.countDocuments({ isPublished: true });

  // Quiz attempts per day (last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const dailyAttempts = await UserProgress.aggregate([
    {
      $match: {
        createdAt: { $gte: thirtyDaysAgo },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Average score
  const avgScoreResult = await UserProgress.aggregate([
    {
      $group: {
        _id: null,
        avgScore: { $avg: '$score' },
      },
    },
  ]);
  const avgScore = avgScoreResult[0]?.avgScore || 0;

  // Most popular quizzes
  const popularQuizzes = await UserProgress.aggregate([
    {
      $group: {
        _id: '$quizId',
        attempts: { $sum: 1 },
        avgScore: { $avg: '$score' },
      },
    },
    { $sort: { attempts: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: 'quizzes',
        localField: '_id',
        foreignField: '_id',
        as: 'quiz',
      },
    },
    { $unwind: '$quiz' },
    {
      $project: {
        quizId: '$_id',
        quizTitle: '$quiz.title',
        attempts: 1,
        avgScore: { $round: ['$avgScore', 2] },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalQuizzes,
      publishedQuizzes,
      dailyAttempts,
      avgScore: Math.round(avgScore * 10) / 10,
      popularQuizzes,
    },
  });
});

/**
 * @desc    Get gamification analytics
 * @route   GET /api/admin/analytics/gamification
 * @access  Private/Admin
 */
export const getGamificationAnalytics = asyncHandler(async (req, res) => {
  // XP distribution
  const xpDistribution = await User.aggregate([
    { $match: { isDeleted: false } },
    {
      $bucket: {
        groupBy: '$xp',
        boundaries: [0, 500, 1000, 2000, 5000, 10000, Infinity],
        default: '10000+',
        output: {
          count: { $sum: 1 },
        },
      },
    },
  ]);

  // Average streak
  const avgStreakResult = await User.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: null,
        avgStreak: { $avg: '$streak' },
        maxStreak: { $max: '$streak' },
      },
    },
  ]);
  const avgStreak = avgStreakResult[0]?.avgStreak || 0;
  const maxStreak = avgStreakResult[0]?.maxStreak || 0;

  // Medal unlock statistics
  const medalStats = await Reward.aggregate([
    {
      $lookup: {
        from: 'users',
        let: { medalName: '$name' },
        pipeline: [
          {
            $match: {
              $expr: { $in: ['$$medalName', '$medals'] },
              isDeleted: false,
            },
          },
        ],
        as: 'users',
      },
    },
    {
      $project: {
        name: 1,
        description: 1,
        xpRequirement: 1,
        usersUnlocked: { $size: '$users' },
      },
    },
    { $sort: { usersUnlocked: -1 } },
  ]);

  // Top users by XP
  const topUsers = await User.find({ isDeleted: false })
    .select('name email xp streak medals')
    .sort({ xp: -1 })
    .limit(10);

  res.status(200).json({
    success: true,
    data: {
      xpDistribution,
      avgStreak: Math.round(avgStreak * 10) / 10,
      maxStreak,
      medalStats,
      topUsers,
    },
  });
});

/**
 * @desc    Get error logs (optional)
 * @route   GET /api/admin/analytics/errors
 * @access  Private/Admin
 */
export const getErrorLogs = asyncHandler(async (req, res) => {
  // TODO: Implement error logging system
  // This would typically come from a logging service or database

  res.status(200).json({
    success: true,
    message: 'Error logs endpoint - implement logging system',
    data: [],
  });
});

