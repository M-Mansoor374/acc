import express from 'express';
import {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  resetStreak,
  resetXP,
  getUserProgress,
  assignXP,
} from '../controllers/adminUserController.js';
import { authMiddleware, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

/**
 * @route   POST /api/admin/users
 * @desc    Create new user
 * @access  Private/Admin
 */
router.post('/', createUser);

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with filters
 * @access  Private/Admin
 */
router.get('/', getAllUsers);

/**
 * @route   GET /api/admin/users/:id
 * @desc    Get single user by ID
 * @access  Private/Admin
 */
router.get('/:id', getUserById);

/**
 * @route   PATCH /api/admin/users/:id
 * @desc    Update user
 * @access  Private/Admin
 */
router.patch('/:id', updateUser);

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Delete user (soft delete)
 * @access  Private/Admin
 */
router.delete('/:id', deleteUser);

/**
 * @route   PATCH /api/admin/users/:id/reset-streak
 * @desc    Reset user streak
 * @access  Private/Admin
 */
router.patch('/:id/reset-streak', resetStreak);

/**
 * @route   PATCH /api/admin/users/:id/reset-xp
 * @desc    Reset user XP
 * @access  Private/Admin
 */
router.patch('/:id/reset-xp', resetXP);

/**
 * @route   GET /api/admin/users/:id/progress
 * @desc    Get user progress/quiz history
 * @access  Private/Admin
 */
router.get('/:id/progress', getUserProgress);

/**
 * @route   PATCH /api/admin/users/:id/xp
 * @desc    Assign XP to user
 * @access  Private/Admin
 */
router.patch('/:id/xp', assignXP);

export default router;

