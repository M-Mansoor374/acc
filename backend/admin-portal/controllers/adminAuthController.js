import Admin from '../models/Admin.js';
import generateToken from '../utils/generateToken.js';
import asyncHandler from '../utils/asyncHandler.js';
import bcrypt from 'bcryptjs';

/**
 * @desc    Admin login
 * @route   POST /api/admin/auth/login
 * @access  Public
 */
export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validate input
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email and password',
    });
  }

  // Find admin by email (include password field)
  const admin = await Admin.findOne({ email }).select('+password');

  if (!admin) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  // Check if admin is active
  if (!admin.isActive) {
    return res.status(401).json({
      success: false,
      message: 'Admin account is inactive. Please contact support.',
    });
  }

  // Compare password
  const isPasswordCorrect = await admin.comparePassword(password);
  if (!isPasswordCorrect) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  // Update last login
  admin.lastLogin = new Date();
  await admin.save();

  // Generate JWT token
  const token = generateToken(admin._id);

  // Return success response
  res.status(200).json({
    success: true,
    token,
    admin: {
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      lastLogin: admin.lastLogin,
    },
  });
});

/**
 * @desc    Get current admin profile
 * @route   GET /api/admin/auth/me
 * @access  Private
 */
export const getAdminProfile = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.admin._id).select('-password');

  res.status(200).json({
    success: true,
    data: admin,
  });
});

/**
 * @desc    Update admin profile
 * @route   PATCH /api/admin/auth/update-profile
 * @access  Private
 */
export const updateAdminProfile = asyncHandler(async (req, res) => {
  const { name, email, currentPassword, newPassword } = req.body;

  const admin = await Admin.findById(req.admin._id).select('+password');

  if (!admin) {
    return res.status(404).json({
      success: false,
      message: 'Admin not found',
    });
  }

  // Update name
  if (name !== undefined) {
    admin.name = name;
  }

  // Update email
  if (email !== undefined && email !== admin.email) {
    // Check if email is already taken
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin && existingAdmin._id.toString() !== admin._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Email is already in use',
      });
    }
    admin.email = email;
  }

  // Update password if provided
  if (newPassword) {
    if (!currentPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password is required to change password',
      });
    }

    // Verify current password
    const isPasswordCorrect = await admin.comparePassword(currentPassword);
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    // Validate new password
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters',
      });
    }

    // Hash and set new password
    const salt = await bcrypt.genSalt(10);
    admin.password = await bcrypt.hash(newPassword, salt);
  }

  await admin.save();

  // Return updated admin without password
  const updatedAdmin = await Admin.findById(admin._id).select('-password');

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: updatedAdmin,
  });
});

