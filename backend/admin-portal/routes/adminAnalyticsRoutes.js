import express from 'express';
import {
  getOverviewAnalytics,
  getQuizAnalytics,
  getGamificationAnalytics,
  getErrorLogs,
} from '../controllers/adminAnalyticsController.js';
import { authMiddleware, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

/**
 * @route   GET /api/admin/analytics/overview
 * @desc    Get overview analytics
 * @access  Private/Admin
 */
router.get('/overview', getOverviewAnalytics);

/**
 * @route   GET /api/admin/analytics/quizzes
 * @desc    Get quiz analytics
 * @access  Private/Admin
 */
router.get('/quizzes', getQuizAnalytics);

/**
 * @desc    Get gamification analytics
 * @route   GET /api/admin/analytics/gamification
 * @access  Private/Admin
 */
router.get('/gamification', getGamificationAnalytics);

/**
 * @route   GET /api/admin/analytics/errors
 * @desc    Get error logs
 * @access  Private/Admin
 */
router.get('/errors', getErrorLogs);

export default router;

