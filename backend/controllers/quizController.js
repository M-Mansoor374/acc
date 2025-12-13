const mongoose = require('mongoose');

// Admin portal database connection
let adminConnection = null;

const getAdminDbConnection = async () => {
  if (!adminConnection || adminConnection.readyState !== 1) {
    const adminDbUri = process.env.ADMIN_MONGODB_URI || 'mongodb://localhost:27017/acceptopia-admin';
    adminConnection = mongoose.createConnection(adminDbUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    // Wait for connection
    if (adminConnection.readyState === 0) {
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Database connection timeout'));
        }, 10000);
        
        adminConnection.once('connected', () => {
          clearTimeout(timeout);
          resolve();
        });
        
        adminConnection.once('error', (err) => {
          clearTimeout(timeout);
          reject(err);
        });
      });
    }
  }
  return adminConnection;
};

/**
 * @desc    Get all published quiz questions for users
 * @route   GET /api/quiz/questions
 * @access  Public (or Private if you want to require auth)
 */
const getPublishedQuestions = async (req, res) => {
  try {
    const adminConn = await getAdminDbConnection();
    
    // Define schemas
    const quizSchema = new mongoose.Schema({
      title: String,
      description: String,
      category: String,
      difficulty: String,
      isPublished: Boolean,
      publishedAt: Date,
    }, { timestamps: true, collection: 'quizzes' });
    
    const questionSchema = new mongoose.Schema({
      quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
      questionText: { type: String, required: true },
      questionType: { type: String, default: 'mcq' },
      options: [{
        text: { type: String, required: true },
        isCorrect: { type: Boolean, default: false },
      }],
      correctAnswers: [String],
      points: { type: Number, default: 10 },
      explanation: String,
      media: String,
      order: { type: Number, default: 0 },
    }, { timestamps: true, collection: 'questions' });
    
    // Get or create models
    const Quiz = adminConn.models.Quiz || adminConn.model('Quiz', quizSchema);
    const Question = adminConn.models.Question || adminConn.model('Question', questionSchema);

    // Find all published quizzes
    const publishedQuizzes = await Quiz.find({ isPublished: true }).lean();

    if (publishedQuizzes.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No published quizzes available',
        data: [],
      });
    }

    // Get all questions from published quizzes
    const quizIds = publishedQuizzes.map(quiz => quiz._id);
    const questions = await Question.find({ quizId: { $in: quizIds } })
      .sort({ order: 1 })
      .lean();

    if (questions.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No questions available in published quizzes',
        data: [],
      });
    }

    // Transform questions to match frontend format
    const transformedQuestions = questions.map((question, index) => {
      // Transform options to match frontend format
      const transformedOptions = question.options.map((option, optIndex) => ({
        id: `${question._id}-option-${optIndex}`,
        label: String.fromCharCode(65 + optIndex), // A, B, C, D...
        value: option.text,
        isCorrect: option.isCorrect,
      }));

      // Determine difficulty level
      const quiz = publishedQuizzes.find(q => q._id.toString() === question.quizId.toString());
      let difficulty = 'Intermediate';
      if (quiz) {
        if (quiz.difficulty === 'easy') difficulty = 'Beginner';
        else if (quiz.difficulty === 'hard') difficulty = 'Advanced';
      }

      // Generate estimated time based on difficulty
      let estimatedTime = '01:00';
      if (difficulty === 'Beginner') estimatedTime = '00:45';
      else if (difficulty === 'Advanced') estimatedTime = '01:30';

      return {
        id: question._id.toString(),
        prompt: question.questionText,
        xpValue: question.points || 50,
        topic: quiz?.category || 'General',
        difficulty: difficulty,
        estimatedTime: estimatedTime,
        hint: question.explanation || null,
        order: question.order || index + 1,
        options: transformedOptions,
      };
    });

    res.status(200).json({
      success: true,
      message: 'Quiz questions retrieved successfully',
      data: transformedQuestions,
    });
  } catch (error) {
    console.error('Error fetching quiz questions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quiz questions',
      error: error.message,
    });
  }
};

module.exports = {
  getPublishedQuestions,
};

