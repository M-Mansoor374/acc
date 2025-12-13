import mongoose from 'mongoose';

const collegeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'College name is required'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    cost: {
      tuition: {
        type: Number,
        required: true,
        min: 0,
      },
      currency: {
        type: String,
        default: 'USD',
      },
    },
    acceptanceDifficulty: {
      type: String,
      enum: ['very-easy', 'easy', 'medium', 'hard', 'very-hard'],
      default: 'medium',
    },
    acceptanceRate: {
      type: Number,
      min: 0,
      max: 100,
    },
    ranking: {
      type: Number,
      min: 1,
    },
    worldRanking: {
      type: Number,
    },
    programs: [
      {
        name: {
          type: String,
          required: true,
        },
        department: {
          type: String,
        },
        duration: {
          type: String,
        },
        degree: {
          type: String,
          enum: ['bachelor', 'master', 'phd', 'diploma'],
        },
      },
    ],
    majorCompatibility: {
      type: [String],
      default: [],
    },
    requirements: {
      gpa: {
        type: Number,
        min: 0,
        max: 4.0,
      },
      sat: {
        type: Number,
        min: 400,
        max: 1600,
      },
      toefl: {
        type: Number,
        min: 0,
        max: 120,
      },
      ielts: {
        type: Number,
        min: 0,
        max: 9,
      },
    },
    website: {
      type: String,
      trim: true,
    },
    logo: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
collegeSchema.index({ country: 1 });
collegeSchema.index({ ranking: 1 });
collegeSchema.index({ acceptanceDifficulty: 1 });

const College = mongoose.model('College', collegeSchema);

export default College;

