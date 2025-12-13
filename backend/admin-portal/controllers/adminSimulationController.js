import Simulation from '../models/Simulation.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * @desc    Create new simulation
 * @route   POST /api/admin/simulations
 * @access  Private/Admin
 */
export const createSimulation = asyncHandler(async (req, res) => {
  const { title, description, difficulty, xpReward, steps } = req.body;

  if (!title || !steps || !Array.isArray(steps) || steps.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Title and at least one step are required',
    });
  }

  // Validate steps
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (!step.question || !step.options || !Array.isArray(step.options) || step.options.length < 2) {
      return res.status(400).json({
        success: false,
        message: `Step ${i + 1}: Question and at least 2 options are required`,
      });
    }
    if (step.correct === undefined || step.correct < 0 || step.correct >= step.options.length) {
      return res.status(400).json({
        success: false,
        message: `Step ${i + 1}: Valid correct answer index is required`,
      });
    }
    if (!step.feedback || !Array.isArray(step.feedback) || step.feedback.length !== step.options.length) {
      return res.status(400).json({
        success: false,
        message: `Step ${i + 1}: Feedback for all options is required`,
      });
    }
    if (!step.delta || !Array.isArray(step.delta) || step.delta.length !== step.options.length) {
      return res.status(400).json({
        success: false,
        message: `Step ${i + 1}: XP delta for all options is required`,
      });
    }
  }

  const simulation = await Simulation.create({
    title,
    description,
    difficulty: difficulty || 'Medium',
    xpReward: xpReward || 0,
    steps: steps.map((step, index) => ({
      ...step,
      order: step.order !== undefined ? step.order : index,
    })),
    createdBy: req.admin._id,
  });

  res.status(201).json({
    success: true,
    message: 'Simulation created successfully',
    data: simulation,
  });
});

/**
 * @desc    Get all simulations
 * @route   GET /api/admin/simulations
 * @access  Private/Admin
 */
export const getAllSimulations = asyncHandler(async (req, res) => {
  const { difficulty, isPublished, search, page = 1, limit = 20 } = req.query;

  const query = {};

  if (difficulty) query.difficulty = difficulty;
  if (isPublished !== undefined) query.isPublished = isPublished === 'true';
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const simulations = await Simulation.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum)
    .populate('createdBy', 'name email')
    .lean();

  const total = await Simulation.countDocuments(query);

  res.status(200).json({
    success: true,
    count: simulations.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    data: simulations,
  });
});

/**
 * @desc    Get simulation by ID
 * @route   GET /api/admin/simulations/:id
 * @access  Private/Admin
 */
export const getSimulationById = asyncHandler(async (req, res) => {
  const simulation = await Simulation.findById(req.params.id)
    .populate('createdBy', 'name email')
    .lean();

  if (!simulation) {
    return res.status(404).json({
      success: false,
      message: 'Simulation not found',
    });
  }

  res.status(200).json({
    success: true,
    data: simulation,
  });
});

/**
 * @desc    Update simulation
 * @route   PATCH /api/admin/simulations/:id
 * @access  Private/Admin
 */
export const updateSimulation = asyncHandler(async (req, res) => {
  const { title, description, difficulty, xpReward, steps, isPublished } = req.body;

  const simulation = await Simulation.findById(req.params.id);

  if (!simulation) {
    return res.status(404).json({
      success: false,
      message: 'Simulation not found',
    });
  }

  // Validate steps if provided
  if (steps && Array.isArray(steps)) {
    if (steps.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one step is required',
      });
    }

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      if (!step.question || !step.options || !Array.isArray(step.options) || step.options.length < 2) {
        return res.status(400).json({
          success: false,
          message: `Step ${i + 1}: Question and at least 2 options are required`,
        });
      }
      if (step.correct === undefined || step.correct < 0 || step.correct >= step.options.length) {
        return res.status(400).json({
          success: false,
          message: `Step ${i + 1}: Valid correct answer index is required`,
        });
      }
      if (!step.feedback || !Array.isArray(step.feedback) || step.feedback.length !== step.options.length) {
        return res.status(400).json({
          success: false,
          message: `Step ${i + 1}: Feedback for all options is required`,
        });
      }
      if (!step.delta || !Array.isArray(step.delta) || step.delta.length !== step.options.length) {
        return res.status(400).json({
          success: false,
          message: `Step ${i + 1}: XP delta for all options is required`,
        });
      }
    }
  }

  // Update fields
  if (title !== undefined) simulation.title = title;
  if (description !== undefined) simulation.description = description;
  if (difficulty !== undefined) simulation.difficulty = difficulty;
  if (xpReward !== undefined) simulation.xpReward = xpReward;
  if (steps !== undefined) {
    simulation.steps = steps.map((step, index) => ({
      ...step,
      order: step.order !== undefined ? step.order : index,
    }));
  }
  if (isPublished !== undefined) {
    simulation.isPublished = isPublished;
    if (isPublished && !simulation.publishedAt) {
      simulation.publishedAt = new Date();
    }
  }

  await simulation.save();

  res.status(200).json({
    success: true,
    message: 'Simulation updated successfully',
    data: simulation,
  });
});

/**
 * @desc    Delete simulation
 * @route   DELETE /api/admin/simulations/:id
 * @access  Private/Admin
 */
export const deleteSimulation = asyncHandler(async (req, res) => {
  const simulation = await Simulation.findById(req.params.id);

  if (!simulation) {
    return res.status(404).json({
      success: false,
      message: 'Simulation not found',
    });
  }

  await simulation.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Simulation deleted successfully',
  });
});

/**
 * @desc    Toggle publish status
 * @route   PATCH /api/admin/simulations/:id/publish
 * @access  Private/Admin
 */
export const togglePublish = asyncHandler(async (req, res) => {
  const simulation = await Simulation.findById(req.params.id);

  if (!simulation) {
    return res.status(404).json({
      success: false,
      message: 'Simulation not found',
    });
  }

  simulation.isPublished = !simulation.isPublished;
  if (simulation.isPublished && !simulation.publishedAt) {
    simulation.publishedAt = new Date();
  } else if (!simulation.isPublished) {
    simulation.publishedAt = null;
  }

  await simulation.save();

  res.status(200).json({
    success: true,
    message: `Simulation ${simulation.isPublished ? 'published' : 'unpublished'} successfully`,
    data: simulation,
  });
});

