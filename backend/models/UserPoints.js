const mongoose = require('mongoose');

/**
 * UserPoints Model
 * Stores total points for each user
 */
const userPointsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      unique: true,
      index: true,
    },
    totalPoints: {
      type: Number,
      required: [true, 'Total points are required'],
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Update updatedAt on save
userPointsSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

const UserPoints = mongoose.model('UserPoints', userPointsSchema);

module.exports = UserPoints;

