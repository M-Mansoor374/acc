// API Configuration and Service
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

/**
 * API Service for authentication
 */
class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    // Log the API base URL on initialization (helpful for debugging)
    if (import.meta.env.DEV) {
      console.log(`🔧 API Base URL: ${this.baseURL}`);
      console.log(`🔧 Environment Variable VITE_API_URL: ${import.meta.env.VITE_API_URL || 'not set (using default)'}`);
    }
  }

  /**
   * Generic request handler
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Add auth token if available
    const token = localStorage.getItem('acceptopia-token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log the request for debugging (only in development)
    if (import.meta.env.DEV) {
      console.log(`🔵 API Request: ${options.method || 'GET'} ${url}`);
    }

    try {
      const response = await fetch(url, config);
      
      // Handle non-JSON responses
      let data;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(text || 'API request failed');
      }

      if (!response.ok) {
        throw new Error(data.message || `Request failed with status ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('❌ API Error:', error);
      console.error(`📍 Failed URL: ${url}`);
      console.error(`📍 Base URL: ${this.baseURL}`);
      
      // Handle network errors (Failed to fetch)
      if (error.name === 'TypeError' && (error.message.includes('fetch') || error.message.includes('Failed to fetch'))) {
        const errorMessage = `Failed to connect to server at ${this.baseURL}. Please check:
1. Backend server is running on port 5001
2. MongoDB is running and connected
3. No firewall blocking the connection
4. Try accessing http://localhost:5001/health in your browser`;
        throw new Error(errorMessage);
      }
      
      throw error;
    }
  }

  /**
   * User Signup
   * @param {Object} userData - {name, email, password}
   * @returns {Promise<Object>} Response with token and user data
   */
  async signup(userData) {
    return this.request('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  /**
   * User Login
   * @param {Object} credentials - {email, password}
   * @returns {Promise<Object>} Response with token and user data
   */
  async login(credentials) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  /**
   * Get current user (protected route example)
   * @returns {Promise<Object>} Current user data with progress (XP, streak, medals, level, rank)
   */
  async getCurrentUser() {
    return this.request('/api/auth/me', {
      method: 'GET',
    });
  }

  /**
   * Get current user's profile
   * @returns {Promise<Object>} User profile data
   */
  async getMyProfile() {
    return this.request('/api/profile/me', {
      method: 'GET',
    });
  }

  /**
   * Update current user's profile
   * @param {Object} profileData - Partial profile data (e.g. { bio, avatar, preferences })
   * @returns {Promise<Object>} Updated profile
   */
  async updateProfile(profileData) {
    return this.request('/api/profile/update', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  /**
   * Get quiz questions
   * @returns {Promise<Object>} Response with quiz questions
   */
  async getQuizQuestions() {
    return this.request('/api/quiz/questions', {
      method: 'GET',
    });
  }

  /**
   * Get published simulations
   * @returns {Promise<Object>} Response with published simulations
   */
  async getSimulations() {
    return this.request('/api/simulations', {
      method: 'GET',
    });
  }

  /**
   * Get published resources
   * @param {Object} params - Query parameters (category, type, search)
   * @returns {Promise<Object>} Response with published resources
   */
  async getResources(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/api/resources${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
    });
  }

  /**
   * Upload avatar image
   * @param {File} file - Image file to upload
   * @returns {Promise<Object>} Response with avatar URL
   */
  async uploadAvatar(file) {
    const url = `${this.baseURL}/api/profile/avatar`;
    const formData = new FormData();
    formData.append('avatar', file);

    const token = localStorage.getItem('acceptopia-token');
    const headers = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    // Log the request for debugging (only in development)
    if (import.meta.env.DEV) {
      console.log(`🔵 API Request: POST ${url}`);
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Upload failed with status ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('❌ Avatar Upload Error:', error);
      throw error;
    }
  }

  /**
   * Get user reward points
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Response with total reward points
   */
  async getUserRewardPoints(userId) {
    return this.request(`/api/rewards/user/${userId}`, {
      method: 'GET',
    });
  }

  /**
   * Get reward history for a user
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Response with reward history
   */
  async getRewardHistory(userId) {
    return this.request(`/api/rewards/history/${userId}`, {
      method: 'GET',
    });
  }

  /**
   * Get redeemable rewards
   * @returns {Promise<Object>} Response with redeemable rewards
   */
  async getRedeemableRewards() {
    return this.request('/api/rewards/redeemable', {
      method: 'GET',
    });
  }

  /**
   * Redeem a reward
   * @param {string} rewardId - Reward ID to redeem
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Response with redemption result
   */
  async redeemReward(rewardId, userId) {
    return this.request(`/api/rewards/redeem/${rewardId}`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  /**
   * Create Stripe checkout session
   * @param {string} priceId - Stripe price ID
   * @returns {Promise<Object>} Response with checkout session URL
   */
  async createCheckoutSession(priceId) {
    return this.request('/api/payments/create-checkout-session', {
      method: 'POST',
      body: JSON.stringify({ priceId }),
    });
  }

  /**
   * Create Stripe billing portal session
   * @returns {Promise<Object>} Response with portal session URL
   */
  async createPortalSession() {
    return this.request('/api/payments/create-portal-session', {
      method: 'POST',
    });
  }

  /**
   * Get checkout session details
   * @param {string} sessionId - Stripe checkout session ID
   * @returns {Promise<Object>} Response with session details
   */
  async getCheckoutSession(sessionId) {
    return this.request(`/api/payments/checkout-session/${sessionId}`, {
      method: 'GET',
    });
  }

  /**
   * Get current user's subscription status
   * @returns {Promise<Object>} Response with subscription status
   */
  async getSubscriptionStatus() {
    return this.request('/api/payments/subscription-status', {
      method: 'GET',
    });
  }
}

// Export singleton instance
export const apiService = new ApiService();

// Export helper functions that call the bound instance methods
// This avoids losing the `this` context when importing them.
export const signup = (userData) => apiService.signup(userData);
export const login = (credentials) => apiService.login(credentials);
export const getCurrentUser = () => apiService.getCurrentUser();
export const getMyProfile = () => apiService.getMyProfile();
export const updateProfile = (profileData) => apiService.updateProfile(profileData);
export const getQuizQuestions = () => apiService.getQuizQuestions();
export const getSimulations = () => apiService.getSimulations();
export const getResources = (params) => apiService.getResources(params);
export const uploadAvatar = (file) => apiService.uploadAvatar(file);
export const getUserRewardPoints = (userId) => apiService.getUserRewardPoints(userId);
export const getRewardHistory = (userId) => apiService.getRewardHistory(userId);
export const getRedeemableRewards = () => apiService.getRedeemableRewards();
export const redeemReward = (rewardId) => apiService.redeemReward(rewardId);
export const createCheckoutSession = (priceId) => apiService.createCheckoutSession(priceId);
export const createPortalSession = () => apiService.createPortalSession();
export const getCheckoutSession = (sessionId) => apiService.getCheckoutSession(sessionId);
export const getSubscriptionStatus = () => apiService.getSubscriptionStatus();

