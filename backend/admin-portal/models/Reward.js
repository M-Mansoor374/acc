import mongoose from 'mongoose';

const rewardSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Reward name is required'],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['medal', 'badge', 'achievement', 'milestone'],
      default: 'medal',
    },
    xpRequirement: {
      type: Number,
      required: [true, 'XP requirement is required'],
      min: 0,
    },
    icon: {
      type: String, // URL or icon identifier
      default: null,
    },
    color: {
      type: String,
      default: '#3B82F6',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rarity: {
      type: String,
      enum: ['common', 'rare', 'epic', 'legendary'],
      default: 'common',
    },
    usersUnlocked: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
rewardSchema.index({ isActive: 1 });
rewardSchema.index({ xpRequirement: 1 });

const Reward = mongoose.model('Reward', rewardSchema);

export default Reward;

