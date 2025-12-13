import express from 'express';
import {
  sendNotification,
  sendUserNotification,
  scheduleNotification,
  getAllNotifications,
  getScheduledNotifications,
  updateNotification,
  deleteNotification,
} from '../controllers/adminNotificationController.js';
import { authMiddleware, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

/**
 * @route   POST /api/admin/notifications/send
 * @desc    Send notification to all users
 * @access  Private/Admin
 */
router.post('/send', sendNotification);

/**
 * @route   POST /api/admin/notifications/user/:id
 * @desc    Send notification to specific user
 * @access  Private/Admin
 */
router.post('/user/:id', sendUserNotification);

/**
 * @route   POST /api/admin/notifications/schedule
 * @desc    Schedule notification
 * @access  Private/Admin
 */
router.post('/schedule', scheduleNotification);

/**
 * @route   GET /api/admin/notifications
 * @desc    Get all notifications
 * @access  Private/Admin
 */
router.get('/', getAllNotifications);

/**
 * @route   GET /api/admin/notifications/scheduled
 * @desc    Get scheduled notifications
 * @access  Private/Admin
 */
router.get('/scheduled', getScheduledNotifications);

/**
 * @route   PATCH /api/admin/notifications/:id
 * @desc    Update notification
 * @access  Private/Admin
 */
router.patch('/:id', updateNotification);

/**
 * @route   DELETE /api/admin/notifications/:id
 * @desc    Delete notification
 * @access  Private/Admin
 */
router.delete('/:id', deleteNotification);

export default router;

