const express = require('express');
const {
  createCheckoutSessionHandler,
  createPortalSessionHandler,
  webhookHandler,
  getCheckoutSession,
  getSubscriptionStatus,
} = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * @route   POST /api/payments/create-checkout-session
 * @desc    Create Stripe checkout session
 * @access  Private
 */
router.post('/create-checkout-session', protect, createCheckoutSessionHandler);

/**
 * @route   POST /api/payments/create-portal-session
 * @desc    Create Stripe billing portal session
 * @access  Private
 */
router.post('/create-portal-session', protect, createPortalSessionHandler);

/**
 * @route   GET /api/payments/checkout-session/:sessionId
 * @desc    Get checkout session details
 * @access  Private
 */
router.get('/checkout-session/:sessionId', protect, getCheckoutSession);

/**
 * @route   GET /api/payments/subscription-status
 * @desc    Get current user's subscription status
 * @access  Private
 */
router.get('/subscription-status', protect, getSubscriptionStatus);

/**
 * @route   POST /api/payments/webhook
 * @desc    Handle Stripe webhook events
 * @access  Public (Stripe signature verification)
 * @note    This route must use raw body for signature verification
 */
router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  webhookHandler
);

module.exports = router;

