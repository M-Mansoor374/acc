import express from 'express';
import {
  createSimulation,
  getAllSimulations,
  getSimulationById,
  updateSimulation,
  deleteSimulation,
  togglePublish,
} from '../controllers/adminSimulationController.js';
import { authMiddleware, adminMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

router
  .route('/')
  .post(createSimulation)
  .get(getAllSimulations);

router
  .route('/:id')
  .get(getSimulationById)
  .patch(updateSimulation)
  .delete(deleteSimulation);

router.patch('/:id/publish', togglePublish);

export default router;

