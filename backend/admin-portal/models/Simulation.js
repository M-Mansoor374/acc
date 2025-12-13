import mongoose from 'mongoose';

const stepSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Question is required'],
    trim: true,
  },
  options: {
    type: [String],
    required: [true, 'Options are required'],
    validate: {
      validator: function(v) {
        return v && v.length >= 2;
      },
      message: 'At least 2 options are required',
    },
  },
  correct: {
    type: Number,
    required: [true, 'Correct answer index is required'],
    min: 0,
  },
  feedback: {
    type: [String],
    required: [true, 'Feedback is required'],
    validate: {
      validator: function(v) {
        return v && v.length >= 2;
      },
      message: 'Feedback for all options is required',
    },
  },
  delta: {
    type: [Number],
    required: [true, 'XP delta is required'],
    validate: {
      validator: function(v) {
        return v && v.length >= 2;
      },
      message: 'XP delta for all options is required',
    },
  },
  order: {
    type: Number,
    default: 0,
  },
}, { _id: false });

const simulationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Simulation title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    xpReward: {
      type: Number,
      default: 0,
      min: 0,
    },
    steps: {
      type: [stepSchema],
      required: [true, 'Steps are required'],
      validate: {
        validator: function(v) {
          return v && v.length > 0;
        },
        message: 'At least one step is required',
      },
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
simulationSchema.index({ isPublished: 1 });
simulationSchema.index({ difficulty: 1 });
simulationSchema.index({ createdAt: -1 });

const Simulation = mongoose.model('Simulation', simulationSchema);

export default Simulation;

