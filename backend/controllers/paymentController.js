const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const {
  createCheckoutSession,
  createBillingPortalSession,
  stripe,
} = require('../services/stripeService');

/**
 * @route   POST /api/payments/create-checkout-session
 * @desc    Create Stripe checkout session for subscription
 * @access  Private
 */
const createCheckoutSessionHandler = asyncHandler(async (req, res) => {
  const { priceId } = req.body;
  const user = req.user;

  if (!priceId) {
    return res.status(400).json({
      success: false,
      message: 'Price ID is required',
    });
  }

  // Get frontend URL from environment or use default
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  const successUrl = `${frontendUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${frontendUrl}/payment/cancel`;

  try {
    const session = await createCheckoutSession(
      user,
      priceId,
      successUrl,
      cancelUrl
    );

    res.status(200).json({
      success: true,
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create checkout session',
    });
  }
});

/**
 * @route   POST /api/payments/create-portal-session
 * @desc    Create Stripe billing portal session
 * @access  Private
 */
const createPortalSessionHandler = asyncHandler(async (req, res) => {
  const user = req.user;

  if (!user.stripeCustomerId) {
    return res.status(400).json({
      success: false,
      message: 'No active subscription found',
    });
  }

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const returnUrl = `${frontendUrl}/profile`;

  try {
    const session = await createBillingPortalSession(
      user.stripeCustomerId,
      returnUrl
    );

    res.status(200).json({
      success: true,
      url: session.url,
    });
  } catch (error) {
    console.error('Error creating portal session:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create portal session',
    });
  }
});

/**
 * @route   POST /api/payments/webhook
 * @desc    Handle Stripe webhook events
 * @access  Public (Stripe signature verification)
 */
const webhookHandler = asyncHandler(async (req, res) => {
  if (!stripe) {
    console.error('Stripe is not configured');
    return res.status(500).json({
      success: false,
      message: 'Stripe is not configured',
    });
  }

  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET is not set');
    return res.status(500).json({
      success: false,
      message: 'Webhook secret not configured',
    });
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;

        // If this is a subscription checkout session
        if (session.mode === 'subscription') {
          const subscriptionId = session.subscription;
          const customerId = session.customer;

          // Retrieve subscription details
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);

          // Find user by customer ID
          const user = await User.findOne({ stripeCustomerId: customerId });

          if (user) {
            // Update user subscription status
            user.subscription = 'premium';
            user.stripeCustomerId = customerId;
            user.stripeSubscriptionId = subscriptionId;
            user.stripePriceId = subscription.items.data[0].price.id;
            user.subscriptionStatus = subscription.status;
            user.subscriptionCurrentPeriodEnd = new Date(
              subscription.current_period_end * 1000
            );

            await user.save();
            console.log(`✅ User ${user.email} subscription activated`);
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const customerId = subscription.customer;

        const user = await User.findOne({ stripeCustomerId: customerId });

        if (user) {
          user.subscriptionStatus = subscription.status;
          user.subscriptionCurrentPeriodEnd = new Date(
            subscription.current_period_end * 1000
          );

          // If subscription is canceled or past_due, set to free
          if (
            subscription.status === 'canceled' ||
            subscription.status === 'past_due' ||
            subscription.status === 'incomplete_expired'
          ) {
            user.subscription = 'free';
          } else if (subscription.status === 'active') {
            user.subscription = 'premium';
          }

          await user.save();
          console.log(`✅ User ${user.email} subscription updated: ${subscription.status}`);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const customerId = subscription.customer;

        const user = await User.findOne({ stripeCustomerId: customerId });

        if (user) {
          user.subscription = 'free';
          user.subscriptionStatus = 'canceled';
          user.stripeSubscriptionId = null;
          user.stripePriceId = null;
          user.subscriptionCurrentPeriodEnd = null;

          await user.save();
          console.log(`✅ User ${user.email} subscription canceled`);
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        const customerId = invoice.customer;

        const user = await User.findOne({ stripeCustomerId: customerId });

        if (user && invoice.subscription) {
          const subscription = await stripe.subscriptions.retrieve(
            invoice.subscription
          );

          user.subscriptionStatus = subscription.status;
          user.subscriptionCurrentPeriodEnd = new Date(
            subscription.current_period_end * 1000
          );

          await user.save();
          console.log(`✅ User ${user.email} invoice payment succeeded`);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        const customerId = invoice.customer;

        const user = await User.findOne({ stripeCustomerId: customerId });

        if (user) {
          user.subscriptionStatus = 'past_due';
          await user.save();
          console.log(`⚠️ User ${user.email} invoice payment failed`);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed',
    });
  }
});

/**
 * @route   GET /api/payments/checkout-session/:sessionId
 * @desc    Get checkout session details
 * @access  Private
 */
const getCheckoutSession = asyncHandler(async (req, res) => {
  if (!stripe) {
    return res.status(500).json({
      success: false,
      message: 'Stripe is not configured',
    });
  }

  const { sessionId } = req.params;

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    res.status(200).json({
      success: true,
      session,
    });
  } catch (error) {
    console.error('Error retrieving checkout session:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve checkout session',
    });
  }
});

/**
 * @route   GET /api/payments/subscription-status
 * @desc    Get current user's subscription status
 * @access  Private
 */
const getSubscriptionStatus = asyncHandler(async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      'subscription stripeCustomerId stripeSubscriptionId subscriptionStatus subscriptionCurrentPeriodEnd'
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      subscription: {
        plan: user.subscription || 'free',
        status: user.subscriptionStatus || null,
        currentPeriodEnd: user.subscriptionCurrentPeriodEnd || null,
        hasActiveSubscription: user.subscription === 'premium' && user.subscriptionStatus === 'active',
      },
    });
  } catch (error) {
    console.error('Error getting subscription status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get subscription status',
    });
  }
});

module.exports = {
  createCheckoutSessionHandler,
  createPortalSessionHandler,
  webhookHandler,
  getCheckoutSession,
  getSubscriptionStatus,
};

