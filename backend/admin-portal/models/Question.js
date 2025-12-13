import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    questionText: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    questionType: {
      type: String,
      enum: ['mcq', 'single-choice', 'multi-choice', 'scenario-based'],
      default: 'mcq',
    },
    options: [
      {
        text: {
          type: String,
          required: true,
        },
        isCorrect: {
          type: Boolean,
          default: false,
        },
      },
    ],
    correctAnswers: {
      type: [String], // Array of option indices or IDs
      required: true,
    },
    points: {
      type: Number,
      default: 10,
      min: 0,
    },
    explanation: {
      type: String,
      trim: true,
    },
    media: {
      type: String, // URL to image/video
      default: null,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
questionSchema.index({ quizId: 1 });
questionSchema.index({ order: 1 });

const Question = mongoose.model('Question', questionSchema);

export default Question;

