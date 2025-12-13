const mongoose = require('mongoose');

/**
 * Get admin database connection
 */
const getAdminDbConnection = async () => {
  if (!global.adminConnection) {
    const adminDbUrl = process.env.ADMIN_DB_URL || process.env.MONGODB_URI || 'mongodb://localhost:27017/acceptopia-admin';
    global.adminConnection = await mongoose.createConnection(adminDbUrl).asPromise();
  }
  return global.adminConnection;
};

/**
 * @desc    Get all published simulations for users
 * @route   GET /api/simulations
 * @access  Public
 */
const getPublishedSimulations = async (req, res) => {
  try {
    const adminConn = await getAdminDbConnection();
    
    // Define simulation schema
    const stepSchema = new mongoose.Schema({
      question: String,
      options: [String],
      correct: Number,
      feedback: [String],
      delta: [Number],
      order: Number,
    }, { _id: false });
    
    const simulationSchema = new mongoose.Schema({
      title: String,
      description: String,
      difficulty: String,
      xpReward: Number,
      steps: [stepSchema],
      isPublished: Boolean,
      publishedAt: Date,
      createdAt: Date,
      updatedAt: Date,
    }, { timestamps: true, collection: 'simulations' });
    
    // Get or create model
    const Simulation = adminConn.models.Simulation || adminConn.model('Simulation', simulationSchema);

    // Find all published simulations
    const simulations = await Simulation.find({ isPublished: true })
      .sort({ createdAt: -1 })
      .lean();

    // Transform to match frontend format (using _id as id)
    const formattedSimulations = simulations.map((sim, index) => ({
      id: sim._id.toString(),
      title: sim.title,
      description: sim.description,
      difficulty: sim.difficulty,
      xpReward: sim.xpReward || 0,
      steps: sim.steps.map((step, stepIndex) => ({
        question: step.question,
        options: step.options,
        correct: step.correct,
        feedback: step.feedback,
        delta: step.delta,
        order: step.order !== undefined ? step.order : stepIndex,
      })),
    }));

    res.status(200).json({
      success: true,
      message: 'Simulations retrieved successfully',
      data: formattedSimulations,
    });
  } catch (error) {
    console.error('Error in getPublishedSimulations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve simulations',
    });
  }
};

module.exports = {
  getPublishedSimulations,
};

