const jwt = require('jsonwebtoken');

/**
 * Generate JWT token for user authentication
 * @param {String} userId - MongoDB user ID
 * @returns {String} JWT token
 */
const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }

  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d', // Token expires in 7 days
  });
};

module.exports = generateToken;
