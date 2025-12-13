/**
 * Authentication Utilities
 * Handles token storage, user data, and auth state
 */

const TOKEN_KEY = 'acceptopia-token';
const USER_KEY = 'acceptopia-user';
const AUTH_FLAG = 'acceptopia-authenticated';

/**
 * Store authentication data after login/signup
 * @param {string} token - JWT token
 * @param {Object} user - User data
 */
export const setAuthData = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  sessionStorage.setItem(AUTH_FLAG, 'true');
};

/**
 * Get stored token
 * @returns {string|null} JWT token
 */
export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

/**
 * Get stored user data
 * @returns {Object|null} User object
 */
export const getUser = () => {
  const userStr = localStorage.getItem(USER_KEY);
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export const isAuthenticated = () => {
  const token = getToken();
  const sessionAuth = sessionStorage.getItem(AUTH_FLAG);
  return !!(token && sessionAuth === 'true');
};

/**
 * Logout user - clear all auth data
 */
export const logout = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(AUTH_FLAG);
  sessionStorage.removeItem('acceptopia-role');
};

/**
 * Update user data in storage (e.g., after profile update)
 * @param {Object} user - Updated user data
 */
export const updateUser = (user) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

