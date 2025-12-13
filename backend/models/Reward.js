const mongoose = require('mongoose');

/**
 * Reward Model
 * Stores all reward types (redeemable items)
 */
const rewardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Reward title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      enum: ['referral', 'quiz', 'upload', 'manual', 'other'],
      default: 'other',
    },
    pointsRequired: {
      type: Number,
      min: 0,
      default: null, // null means it's not redeemable (just an achievement)
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
rewardSchema.index({ category: 1 });
rewardSchema.index({ pointsRequired: 1 });

const Reward = mongoose.model('Reward', rewardSchema);

module.exports = Reward;

