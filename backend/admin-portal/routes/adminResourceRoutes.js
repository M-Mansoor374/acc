import express from 'express';
import {
  createResource,
  getAllResources,
  getResourceById,
  updateResource,
  deleteResource,
  togglePublish,
} from '../controllers/adminResourceController.js';
import { authMiddleware, adminMiddleware } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

/**
 * @route   POST /api/admin/resources
 * @desc    Create new resource (with optional file upload)
 * @access  Private/Admin
 */
router.post('/', upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'resource', maxCount: 1 },
]), createResource);

/**
 * @route   GET /api/admin/resources
 * @desc    Get all resources
 * @access  Private/Admin
 */
router.get('/', getAllResources);

/**
 * @route   GET /api/admin/resources/:id
 * @desc    Get single resource by ID
 * @access  Private/Admin
 */
router.get('/:id', getResourceById);

/**
 * @route   PATCH /api/admin/resources/:id
 * @desc    Update resource (with optional file upload)
 * @access  Private/Admin
 */
router.patch('/:id', upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'resource', maxCount: 1 },
]), updateResource);

/**
 * @route   DELETE /api/admin/resources/:id
 * @desc    Delete resource
 * @access  Private/Admin
 */
router.delete('/:id', deleteResource);

/**
 * @route   PATCH /api/admin/resources/:id/publish
 * @desc    Toggle publish status
 * @access  Private/Admin
 */
router.patch('/:id/publish', togglePublish);

export default router;

