const mongoose = require('mongoose');

/**
 * UserReward Model
 * Tracks reward history - both earned and redeemed
 */
const userRewardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    rewardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reward',
      default: null, // nullable for manual or auto rewards
    },
    type: {
      type: String,
      enum: ['earn', 'redeem'],
      required: [true, 'Reward type is required'],
    },
    points: {
      type: Number,
      required: [true, 'Points are required'],
    },
    status: {
      type: String,
      enum: ['completed', 'pending', 'rejected'],
      default: 'completed',
    },
    source: {
      type: String,
      enum: ['referral', 'quiz', 'upload', 'admin-manual', 'redeem', 'other'],
      required: [true, 'Source is required'],
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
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
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
userRewardSchema.index({ userId: 1, createdAt: -1 });
userRewardSchema.index({ userId: 1, type: 1 });
userRewardSchema.index({ userId: 1, source: 1 });
userRewardSchema.index({ status: 1 });

const UserReward = mongoose.model('UserReward', userRewardSchema);

module.exports = UserReward;

