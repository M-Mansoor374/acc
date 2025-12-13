import jwt from 'jsonwebtoken';

/**
 * Generate JWT token for admin
 * @param {String} adminId - Admin ID
 * @returns {String} JWT token
 */
const generateToken = (adminId) => {
  return jwt.sign({ id: adminId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

export default generateToken;

