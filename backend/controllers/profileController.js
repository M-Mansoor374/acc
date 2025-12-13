const UserProfile = require('../models/UserProfile');
const User = require('../models/User');

/**
 * @desc    Get user profile by userId
 * @route   GET /api/profile/:userId
 * @access  Private (JWT required)
 */
const getProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    // Find profile and populate user data
    const profile = await UserProfile.findOne({ userId }).populate('userId', 'name email');

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: profile,
    });
  } catch (error) {
    console.error('Error in getProfile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile',
    });
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/profile/update
 * @access  Private (JWT required)
 */
const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id; // From JWT middleware
    const { bio, avatar, preferences } = req.body;

    // Validate preferences if provided
    if (preferences) {
      const { theme, notifications, language } = preferences;
      if (theme && !['light', 'dark', 'auto'].includes(theme)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid theme. Must be light, dark, or auto',
        });
      }
    }

    // Find or create profile
    let profile = await UserProfile.findOne({ userId });

    if (!profile) {
      // Create new profile if doesn't exist
      profile = new UserProfile({ userId });
    }

    // Update fields
    if (bio !== undefined) profile.bio = bio;
    if (avatar !== undefined) profile.avatar = avatar;
    if (preferences !== undefined) {
      profile.preferences = {
        ...profile.preferences,
        ...preferences,
      };
    }

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: profile,
    });
  } catch (error) {
    console.error('Error in updateProfile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
    });
  }
};

/**
 * @desc    Add XP to user profile
 * @route   PATCH /api/profile/xp
 * @access  Private (JWT required)
 */
const addXP = async (req, res) => {
  try {
    const userId = req.user._id; // From JWT middleware
    const { amount } = req.body;

    if (!amount || typeof amount !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid XP amount',
      });
    }

    if (amount < 0) {
      return res.status(400).json({
        success: false,
        message: 'XP amount cannot be negative',
      });
    }

    // Find or create profile
    let profile = await UserProfile.findOne({ userId });

    if (!profile) {
      profile = new UserProfile({ userId, xp: amount });
    } else {
      profile.xp += amount;
    }

    await profile.save();

    res.status(200).json({
      success: true,
      message: `Added ${amount} XP successfully`,
      data: {
        currentXP: profile.xp,
        addedXP: amount,
      },
    });
  } catch (error) {
    console.error('Error in addXP:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add XP',
    });
  }
};

/**
 * @desc    Update medals (add or remove)
 * @route   PATCH /api/profile/medals
 * @access  Private (JWT required)
 */
const updateMedals = async (req, res) => {
  try {
    const userId = req.user._id; // From JWT middleware
    const { action, medal } = req.body;

    if (!action || !medal) {
      return res.status(400).json({
        success: false,
        message: 'Please provide action (add/remove) and medal name',
      });
    }

    if (!['add', 'remove'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Action must be either "add" or "remove"',
      });
    }

    // Find or create profile
    let profile = await UserProfile.findOne({ userId });

    if (!profile) {
      profile = new UserProfile({ userId });
    }

    if (action === 'add') {
      // Add medal if not already present
      if (!profile.medals.includes(medal)) {
        profile.medals.push(medal);
      } else {
        return res.status(400).json({
          success: false,
          message: 'Medal already exists',
        });
      }
    } else if (action === 'remove') {
      // Remove medal
      const index = profile.medals.indexOf(medal);
      if (index > -1) {
        profile.medals.splice(index, 1);
      } else {
        return res.status(400).json({
          success: false,
          message: 'Medal not found',
        });
      }
    }

    await profile.save();

    res.status(200).json({
      success: true,
      message: `Medal ${action === 'add' ? 'added' : 'removed'} successfully`,
      data: {
        medals: profile.medals,
      },
    });
  } catch (error) {
    console.error('Error in updateMedals:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update medals',
    });
  }
};

/**
 * @desc    Get current user's profile
 * @route   GET /api/profile/me
 * @access  Private (JWT required)
 */
const getMyProfile = async (req, res) => {
  try {
    const userId = req.user._id; // From JWT middleware

    // Find or create profile
    let profile = await UserProfile.findOne({ userId }).populate('userId', 'name email');

    if (!profile) {
      // Create new profile if doesn't exist
      profile = new UserProfile({ userId });
      await profile.save();
      profile = await UserProfile.findOne({ userId }).populate('userId', 'name email');
    }

    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: profile,
    });
  } catch (error) {
    console.error('Error in getMyProfile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile',
    });
  }
};

/**
 * @desc    Upload avatar
 * @route   POST /api/profile/avatar
 * @access  Private (JWT required)
 */
const uploadAvatar = async (req, res) => {
  try {
    const userId = req.user._id;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image file',
      });
    }

    // Construct avatar URL
    const avatarUrl = `/uploads/profile/${req.file.filename}`;

    // Find or create profile
    let profile = await UserProfile.findOne({ userId });

    if (!profile) {
      profile = new UserProfile({ userId, avatar: avatarUrl });
    } else {
      profile.avatar = avatarUrl;
    }

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: {
        avatar: avatarUrl,
      },
    });
  } catch (error) {
    console.error('Error in uploadAvatar:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload avatar',
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  addXP,
  updateMedals,
  getMyProfile,
  uploadAvatar,
};

