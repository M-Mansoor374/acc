import express from 'express';
import { adminLogin, getAdminProfile, updateAdminProfile } from '../controllers/adminAuthController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   POST /api/admin/auth/login
 * @desc    Admin login
 * @access  Public
 */
router.post('/login', adminLogin);

/**
 * @route   GET /api/admin/auth/me
 * @desc    Get current admin profile
 * @access  Private
 */
router.get('/me', authMiddleware, getAdminProfile);

/**
 * @route   PATCH /api/admin/auth/update-profile
 * @desc    Update admin profile
 * @access  Private
 */
router.patch('/update-profile', authMiddleware, updateAdminProfile);

export default router;

