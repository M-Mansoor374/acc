import Notification from '../models/Notification.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * @desc    Send notification to all users
 * @route   POST /api/admin/notifications/send
 * @access  Private/Admin
 */
export const sendNotification = asyncHandler(async (req, res) => {
  const { title, message, type, target } = req.body;

  if (!title || !message || !type) {
    return res.status(400).json({
      success: false,
      message: 'Title, message, and type are required',
    });
  }

  // Build user query based on target
  let userQuery = { isDeleted: false, status: 'active' };
  if (target === 'premium') {
    userQuery.subscription = 'premium';
  } else if (target === 'free') {
    userQuery.subscription = 'free';
  }

  const users = await User.find(userQuery).select('_id email');

  // Create notification record
  const notification = await Notification.create({
    title,
    message,
    type,
    target: target || 'all',
    status: 'sent',
    sentAt: new Date(),
    createdBy: req.admin._id,
  });

  // TODO: Integrate with email service (SendGrid, AWS SES, etc.)
  // TODO: Integrate with push notification service (Firebase, OneSignal, etc.)

  res.status(200).json({
    success: true,
    message: `Notification sent to ${users.length} users`,
    data: {
      notification,
      usersCount: users.length,
    },
  });
});

/**
 * @desc    Send notification to specific user
 * @route   POST /api/admin/notifications/user/:id
 * @access  Private/Admin
 */
export const sendUserNotification = asyncHandler(async (req, res) => {
  const { title, message, type } = req.body;
  const { id } = req.params;

  if (!title || !message || !type) {
    return res.status(400).json({
      success: false,
      message: 'Title, message, and type are required',
    });
  }

  const user = await User.findById(id);

  if (!user || user.isDeleted) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  // Create notification record
  const notification = await Notification.create({
    title,
    message,
    type,
    target: 'specific',
    targetUsers: [user._id],
    status: 'sent',
    sentAt: new Date(),
    createdBy: req.admin._id,
  });

  // TODO: Send actual notification to user

  res.status(200).json({
    success: true,
    message: 'Notification sent to user',
    data: notification,
  });
});

/**
 * @desc    Schedule notification
 * @route   POST /api/admin/notifications/schedule
 * @access  Private/Admin
 */
export const scheduleNotification = asyncHandler(async (req, res) => {
  const { title, message, type, target, scheduledAt } = req.body;

  if (!title || !message || !type || !scheduledAt) {
    return res.status(400).json({
      success: false,
      message: 'Title, message, type, and scheduledAt are required',
    });
  }

  const scheduledDate = new Date(scheduledAt);
  if (scheduledDate < new Date()) {
    return res.status(400).json({
      success: false,
      message: 'Scheduled date must be in the future',
    });
  }

  const notification = await Notification.create({
    title,
    message,
    type,
    target: target || 'all',
    scheduledAt: scheduledDate,
    status: 'scheduled',
    createdBy: req.admin._id,
  });

  // TODO: Set up cron job or queue to send at scheduled time

  res.status(201).json({
    success: true,
    message: 'Notification scheduled successfully',
    data: notification,
  });
});

/**
 * @desc    Get all notifications
 * @route   GET /api/admin/notifications
 * @access  Private/Admin
 */
export const getAllNotifications = asyncHandler(async (req, res) => {
  const { status, type, target, page = 1, limit = 20 } = req.query;

  const query = {};
  if (status) query.status = status;
  if (type) query.type = type;
  if (target) query.target = target;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const notifications = await Notification.find(query)
    .populate('createdBy', 'name email')
    .populate('targetUsers', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Notification.countDocuments(query);

  res.status(200).json({
    success: true,
    count: notifications.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: notifications,
  });
});

/**
 * @desc    Get scheduled notifications
 * @route   GET /api/admin/notifications/scheduled
 * @access  Private/Admin
 */
export const getScheduledNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({
    status: 'scheduled',
    scheduledAt: { $gte: new Date() },
  })
    .populate('createdBy', 'name email')
    .sort({ scheduledAt: 1 });

  res.status(200).json({
    success: true,
    count: notifications.length,
    data: notifications,
  });
});

/**
 * @desc    Update notification
 * @route   PATCH /api/admin/notifications/:id
 * @access  Private/Admin
 */
export const updateNotification = asyncHandler(async (req, res) => {
  const { title, message, type, target, scheduledAt, status } = req.body;
  const { id } = req.params;

  const notification = await Notification.findById(id);

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found',
    });
  }

  // Update fields
  if (title !== undefined) notification.title = title;
  if (message !== undefined) notification.message = message;
  if (type !== undefined) notification.type = type;
  if (target !== undefined) notification.target = target;
  if (scheduledAt !== undefined) notification.scheduledAt = new Date(scheduledAt);
  if (status !== undefined) notification.status = status;

  await notification.save();

  res.status(200).json({
    success: true,
    message: 'Notification updated successfully',
    data: notification,
  });
});

/**
 * @desc    Delete notification
 * @route   DELETE /api/admin/notifications/:id
 * @access  Private/Admin
 */
export const deleteNotification = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const notification = await Notification.findById(id);

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found',
    });
  }

  await Notification.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: 'Notification deleted successfully',
  });
});

