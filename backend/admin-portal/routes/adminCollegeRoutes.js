import express from 'express';
import {
  createCollege,
  getAllColleges,
  getCollegeById,
  updateCollege,
  deleteCollege,
  bulkUploadColleges,
} from '../controllers/adminCollegeController.js';
import { authMiddleware, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

/**
 * @route   POST /api/admin/colleges
 * @desc    Create new college
 * @access  Private/Admin
 */
router.post('/', createCollege);

/**
 * @route   GET /api/admin/colleges
 * @desc    Get all colleges
 * @access  Private/Admin
 */
router.get('/', getAllColleges);

/**
 * @route   GET /api/admin/colleges/:id
 * @desc    Get single college by ID
 * @access  Private/Admin
 */
router.get('/:id', getCollegeById);

/**
 * @route   PATCH /api/admin/colleges/:id
 * @desc    Update college
 * @access  Private/Admin
 */
router.patch('/:id', updateCollege);

/**
 * @route   DELETE /api/admin/colleges/:id
 * @desc    Delete college
 * @access  Private/Admin
 */
router.delete('/:id', deleteCollege);

/**
 * @route   POST /api/admin/colleges/bulk
 * @desc    Bulk upload colleges
 * @access  Private/Admin
 */
router.post('/bulk', bulkUploadColleges);

export default router;

