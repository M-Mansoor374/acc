import Quiz from '../models/Quiz.js';
import Question from '../models/Question.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * @desc    Create new quiz
 * @route   POST /api/admin/quizzes
 * @access  Private/Admin
 */
export const createQuiz = asyncHandler(async (req, res) => {
  const { title, description, category, difficulty, thumbnail, totalPoints } = req.body;

  if (!title || !category) {
    return res.status(400).json({
      success: false,
      message: 'Title and category are required',
    });
  }

  const quiz = await Quiz.create({
    title,
    description,
    category,
    difficulty: difficulty || 'medium',
    thumbnail,
    totalPoints: totalPoints || 0,
    createdBy: req.admin._id,
  });

  res.status(201).json({
    success: true,
    message: 'Quiz created successfully',
    data: quiz,
  });
});

/**
 * @desc    Get all quizzes
 * @route   GET /api/admin/quizzes
 * @access  Private/Admin
 */
export const getAllQuizzes = asyncHandler(async (req, res) => {
  const { category, difficulty, isPublished, search, page = 1, limit = 20 } = req.query;

  const query = {};

  if (category) query.category = category;
  if (difficulty) query.difficulty = difficulty;
  if (isPublished !== undefined) query.isPublished = isPublished === 'true';
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const quizzes = await Quiz.find(query)
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Quiz.countDocuments(query);

  res.status(200).json({
    success: true,
    count: quizzes.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: quizzes,
  });
});

/**
 * @desc    Get single quiz by ID
 * @route   GET /api/admin/quizzes/:id
 * @access  Private/Admin
 */
export const getQuizById = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id).populate('createdBy', 'name email');

  if (!quiz) {
    return res.status(404).json({
      success: false,
      message: 'Quiz not found',
    });
  }

  // Get questions for this quiz
  const questions = await Question.find({ quizId: req.params.id }).sort({ order: 1 });

  res.status(200).json({
    success: true,
    data: {
      ...quiz.toObject(),
      questions,
    },
  });
});

/**
 * @desc    Update quiz
 * @route   PATCH /api/admin/quizzes/:id
 * @access  Private/Admin
 */
export const updateQuiz = asyncHandler(async (req, res) => {
  const { title, description, category, difficulty, thumbnail, totalPoints, isPublished } = req.body;

  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    return res.status(404).json({
      success: false,
      message: 'Quiz not found',
    });
  }

  if (title !== undefined) quiz.title = title;
  if (description !== undefined) quiz.description = description;
  if (category !== undefined) quiz.category = category;
  if (difficulty !== undefined) quiz.difficulty = difficulty;
  if (thumbnail !== undefined) quiz.thumbnail = thumbnail;
  if (totalPoints !== undefined) quiz.totalPoints = totalPoints;
  if (isPublished !== undefined) {
    quiz.isPublished = isPublished;
    if (isPublished && !quiz.publishedAt) {
      quiz.publishedAt = new Date();
    }
  }

  // Update total questions count
  const questionCount = await Question.countDocuments({ quizId: req.params.id });
  quiz.totalQuestions = questionCount;

  await quiz.save();

  res.status(200).json({
    success: true,
    message: 'Quiz updated successfully',
    data: quiz,
  });
});

/**
 * @desc    Delete quiz
 * @route   DELETE /api/admin/quizzes/:id
 * @access  Private/Admin
 */
export const deleteQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    return res.status(404).json({
      success: false,
      message: 'Quiz not found',
    });
  }

  // Delete all questions associated with this quiz
  await Question.deleteMany({ quizId: req.params.id });

  // Delete quiz
  await Quiz.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Quiz deleted successfully',
  });
});

/**
 * @desc    Publish/Unpublish quiz
 * @route   PATCH /api/admin/quizzes/:id/publish
 * @access  Private/Admin
 */
export const togglePublish = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);

  if (!quiz) {
    return res.status(404).json({
      success: false,
      message: 'Quiz not found',
    });
  }

  quiz.isPublished = !quiz.isPublished;
  if (quiz.isPublished && !quiz.publishedAt) {
    quiz.publishedAt = new Date();
  }

  await quiz.save();

  res.status(200).json({
    success: true,
    message: `Quiz ${quiz.isPublished ? 'published' : 'unpublished'} successfully`,
    data: quiz,
  });
});

/**
 * @desc    Add question to quiz
 * @route   POST /api/admin/quizzes/:id/questions
 * @access  Private/Admin
 */
export const addQuestion = asyncHandler(async (req, res) => {
  const { questionText, questionType, options, correctAnswers, points, explanation, media, order } = req.body;

  if (!questionText || !options || !correctAnswers) {
    return res.status(400).json({
      success: false,
      message: 'Question text, options, and correct answers are required',
    });
  }

  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) {
    return res.status(404).json({
      success: false,
      message: 'Quiz not found',
    });
  }

  const question = await Question.create({
    quizId: req.params.id,
    questionText,
    questionType: questionType || 'mcq',
    options,
    correctAnswers,
    points: points || 10,
    explanation,
    media,
    order: order || 0,
  });

  // Update quiz total questions and points
  const questionCount = await Question.countDocuments({ quizId: req.params.id });
  const totalPoints = await Question.aggregate([
    { $match: { quizId: quiz._id } },
    { $group: { _id: null, total: { $sum: '$points' } } },
  ]);

  quiz.totalQuestions = questionCount;
  quiz.totalPoints = totalPoints[0]?.total || 0;
  await quiz.save();

  res.status(201).json({
    success: true,
    message: 'Question added successfully',
    data: question,
  });
});

/**
 * @desc    Update question
 * @route   PATCH /api/admin/questions/:id
 * @access  Private/Admin
 */
export const updateQuestion = asyncHandler(async (req, res) => {
  const { questionText, questionType, options, correctAnswers, points, explanation, media, order } = req.body;

  const question = await Question.findById(req.params.id);

  if (!question) {
    return res.status(404).json({
      success: false,
      message: 'Question not found',
    });
  }

  if (questionText !== undefined) question.questionText = questionText;
  if (questionType !== undefined) question.questionType = questionType;
  if (options !== undefined) question.options = options;
  if (correctAnswers !== undefined) question.correctAnswers = correctAnswers;
  if (points !== undefined) question.points = points;
  if (explanation !== undefined) question.explanation = explanation;
  if (media !== undefined) question.media = media;
  if (order !== undefined) question.order = order;

  await question.save();

  // Update quiz total points
  const quiz = await Quiz.findById(question.quizId);
  const totalPoints = await Question.aggregate([
    { $match: { quizId: quiz._id } },
    { $group: { _id: null, total: { $sum: '$points' } } },
  ]);
  quiz.totalPoints = totalPoints[0]?.total || 0;
  await quiz.save();

  res.status(200).json({
    success: true,
    message: 'Question updated successfully',
    data: question,
  });
});

/**
 * @desc    Delete question
 * @route   DELETE /api/admin/questions/:id
 * @access  Private/Admin
 */
export const deleteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id);

  if (!question) {
    return res.status(404).json({
      success: false,
      message: 'Question not found',
    });
  }

  const quizId = question.quizId;

  await Question.findByIdAndDelete(req.params.id);

  // Update quiz total questions and points
  const quiz = await Quiz.findById(quizId);
  const questionCount = await Question.countDocuments({ quizId });
  const totalPoints = await Question.aggregate([
    { $match: { quizId } },
    { $group: { _id: null, total: { $sum: '$points' } } },
  ]);

  quiz.totalQuestions = questionCount;
  quiz.totalPoints = totalPoints[0]?.total || 0;
  await quiz.save();

  res.status(200).json({
    success: true,
    message: 'Question deleted successfully',
  });
});

