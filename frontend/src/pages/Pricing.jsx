import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiCheck, HiStar, HiSparkles, HiLockClosed } from 'react-icons/hi';
import { apiService } from '../services/api';

const Pricing = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);

  // Stripe Price IDs - Replace these with your actual Stripe Price IDs
  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: '$0',
      period: 'forever',
      description: 'Perfect for getting started',
      features: [
        'Access to basic quizzes',
        'Limited simulations',
        'Basic resources',
        'Community support',
        'Progress tracking',
      ],
      cta: 'Current Plan',
      popular: false,
      priceId: null,
    },
    {
      id: 'premium',
      name: 'Premium',
      price: '$9.99',
      period: 'month',
      description: 'Unlock all features and content',
      features: [
        'Unlimited quizzes',
        'All premium simulations',
        'Exclusive resources',
        'Priority support',
        'Advanced analytics',
        'Early access to new features',
        'Ad-free experience',
        'Custom learning paths',
      ],
      cta: 'Upgrade to Premium',
      popular: true,
      priceId: process.env.VITE_STRIPE_PREMIUM_PRICE_ID || 'price_premium_monthly',
    },
  ];

  useEffect(() => {
    checkSubscriptionStatus();
  }, []);

  const checkSubscriptionStatus = async () => {
    try {
      const response = await apiService.getSubscriptionStatus();
      setSubscriptionStatus(response.subscription);
    } catch (error) {
      console.error('Error checking subscription status:', error);
    }
  };

  const handleSubscribe = async (priceId) => {
    if (!priceId) {
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.createCheckoutSession(priceId);
      
      // Redirect to Stripe Checkout
      if (response.url) {
        window.location.href = response.url;
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      alert(error.message || 'Failed to start checkout. Please try again.');
      setLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    setLoading(true);
    try {
      const response = await apiService.createPortalSession();
      
      // Redirect to Stripe Billing Portal
      if (response.url) {
        window.location.href = response.url;
      }
    } catch (error) {
      console.error('Error creating portal session:', error);
      alert(error.message || 'Failed to open billing portal. Please try again.');
      setLoading(false);
    }
  };

  const isPremium = subscriptionStatus?.plan === 'premium' && subscriptionStatus?.hasActiveSubscription;

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark via-dark-light to-dark pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-light mb-4">
            Choose Your Plan
          </h1>
          <p className="text-lg sm:text-xl text-light/70 max-w-2xl mx-auto">
            Unlock premium features and accelerate your learning journey
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-12">
          {plans.map((plan, index) => {
            const isCurrentPlan = 
              (plan.id === 'free' && !isPremium) || 
              (plan.id === 'premium' && isPremium);

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className={`relative rounded-2xl p-8 ${
                  plan.popular
                    ? 'bg-gradient-to-br from-purple/20 via-dark-light to-dark-light border-2 border-purple/50 shadow-2xl shadow-purple/20'
                    : 'bg-dark-light border-2 border-bright/10'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-purple to-bright text-white text-xs font-bold px-4 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    {plan.id === 'premium' ? (
                      <HiSparkles className="text-2xl text-purple" />
                    ) : (
                      <HiStar className="text-2xl text-bright" />
                    )}
                    <h3 className="text-2xl font-bold text-light">{plan.name}</h3>
                  </div>
                  <div className="mb-2">
                    <span className="text-4xl font-extrabold text-light">{plan.price}</span>
                    {plan.period !== 'forever' && (
                      <span className="text-light/60 text-lg">/{plan.period}</span>
                    )}
                  </div>
                  <p className="text-light/70 text-sm">{plan.description}</p>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <HiCheck className="text-bright flex-shrink-0 mt-0.5" />
                      <span className="text-light/80 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                {isCurrentPlan ? (
                  <button
                    disabled
                    className="w-full py-3 px-6 rounded-xl bg-dark border-2 border-bright/30 text-bright/50 font-semibold cursor-not-allowed"
                  >
                    {plan.id === 'premium' ? 'Current Plan' : 'Current Plan'}
                  </button>
                ) : plan.id === 'premium' && isPremium ? (
                  <button
                    onClick={handleManageSubscription}
                    disabled={loading}
                    className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-bright to-purple text-white font-semibold hover:shadow-lg hover:shadow-purple/30 transition-all duration-300 disabled:opacity-50"
                  >
                    {loading ? 'Loading...' : 'Manage Subscription'}
                  </button>
                ) : (
                  <button
                    onClick={() => handleSubscribe(plan.priceId)}
                    disabled={loading || !plan.priceId}
                    className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-bright to-purple text-white font-semibold hover:shadow-lg hover:shadow-purple/30 transition-all duration-300 disabled:opacity-50"
                  >
                    {loading ? 'Processing...' : plan.cta}
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Additional Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center max-w-2xl mx-auto"
        >
          <div className="bg-dark-light rounded-xl p-6 border border-bright/10">
            <div className="flex items-center justify-center gap-2 mb-3">
              <HiLockClosed className="text-bright" />
              <h3 className="text-lg font-semibold text-light">Secure Payment</h3>
            </div>
            <p className="text-light/70 text-sm">
              All payments are processed securely through Stripe. You can cancel your subscription at any time.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Pricing;

