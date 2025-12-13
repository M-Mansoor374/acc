import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiCheckCircle, HiArrowRight } from 'react-icons/hi';
import { apiService } from '../services/api';

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);

  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      verifySession();
    } else {
      setLoading(false);
    }
  }, [sessionId]);

  const verifySession = async () => {
    try {
      const response = await apiService.getCheckoutSession(sessionId);
      setSession(response.session);
      setLoading(false);
    } catch (error) {
      console.error('Error verifying session:', error);
      setLoading(false);
    }
  };

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark via-dark-light to-dark flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bright mx-auto mb-4"></div>
          <p className="text-light">Verifying payment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark via-dark-light to-dark flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full bg-dark-light rounded-2xl p-8 border-2 border-bright/20 shadow-2xl"
      >
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="mb-6"
          >
            <HiCheckCircle className="text-6xl text-bright mx-auto" />
          </motion.div>

          <h1 className="text-3xl font-bold text-light mb-3">
            Payment Successful!
          </h1>

          <p className="text-light/70 mb-6">
            Thank you for your subscription. Your premium account has been activated.
          </p>

          {session && (
            <div className="bg-dark rounded-xl p-4 mb-6 border border-bright/10">
              <p className="text-xs text-light/60 mb-2">Session ID</p>
              <p className="text-sm text-light/80 font-mono break-all">
                {session.id}
              </p>
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleGoToDashboard}
            className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-bright to-purple text-white font-semibold hover:shadow-lg hover:shadow-purple/30 transition-all duration-300 flex items-center justify-center gap-2"
          >
            Go to Dashboard
            <HiArrowRight />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentSuccess;

