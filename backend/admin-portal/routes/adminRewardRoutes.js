import express from 'express';
import {
  createReward,
  getAllRewards,
  getRewardById,
  updateReward,
  deleteReward,
} from '../controllers/adminRewardController.js';
import { authMiddleware, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

/**
 * @route   POST /api/admin/rewards
 * @desc    Create new reward/medal
 * @access  Private/Admin
 */
router.post('/', createReward);

/**
 * @route   GET /api/admin/rewards
 * @desc    Get all rewards
 * @access  Private/Admin
 */
router.get('/', getAllRewards);

/**
 * @route   GET /api/admin/rewards/:id
 * @desc    Get single reward by ID
 * @access  Private/Admin
 */
router.get('/:id', getRewardById);

/**
 * @route   PATCH /api/admin/rewards/:id
 * @desc    Update reward
 * @access  Private/Admin
 */
router.patch('/:id', updateReward);

/**
 * @route   DELETE /api/admin/rewards/:id
 * @desc    Delete reward
 * @access  Private/Admin
 */
router.delete('/:id', deleteReward);

// Note: XP assignment is handled in adminUserRoutes

export default router;

