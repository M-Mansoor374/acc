import express from 'express';
import {
  createQuiz,
  getAllQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  togglePublish,
  addQuestion,
  updateQuestion,
  deleteQuestion,
} from '../controllers/adminQuizController.js';
import { authMiddleware, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

/**
 * @route   POST /api/admin/quizzes
 * @desc    Create new quiz
 * @access  Private/Admin
 */
router.post('/', createQuiz);

/**
 * @route   GET /api/admin/quizzes
 * @desc    Get all quizzes
 * @access  Private/Admin
 */
router.get('/', getAllQuizzes);

/**
 * @route   GET /api/admin/quizzes/:id
 * @desc    Get single quiz by ID
 * @access  Private/Admin
 */
router.get('/:id', getQuizById);

/**
 * @route   PATCH /api/admin/quizzes/:id
 * @desc    Update quiz
 * @access  Private/Admin
 */
router.patch('/:id', updateQuiz);

/**
 * @route   DELETE /api/admin/quizzes/:id
 * @desc    Delete quiz
 * @access  Private/Admin
 */
router.delete('/:id', deleteQuiz);

/**
 * @route   PATCH /api/admin/quizzes/:id/publish
 * @desc    Publish/Unpublish quiz
 * @access  Private/Admin
 */
router.patch('/:id/publish', togglePublish);

/**
 * @route   POST /api/admin/quizzes/:id/questions
 * @desc    Add question to quiz
 * @access  Private/Admin
 */
router.post('/:id/questions', addQuestion);

/**
 * @route   PATCH /api/admin/questions/:id
 * @desc    Update question
 * @access  Private/Admin
 */
router.patch('/questions/:id', updateQuestion);

/**
 * @route   DELETE /api/admin/questions/:id
 * @desc    Delete question
 * @access  Private/Admin
 */
router.delete('/questions/:id', deleteQuestion);

export default router;

