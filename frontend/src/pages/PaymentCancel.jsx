import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiXCircle, HiArrowLeft, HiArrowRight } from 'react-icons/hi';

const PaymentCancel = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate('/pricing');
  };

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };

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
            <HiXCircle className="text-6xl text-yellow-500 mx-auto" />
          </motion.div>

          <h1 className="text-3xl font-bold text-light mb-3">
            Payment Canceled
          </h1>

          <p className="text-light/70 mb-8">
            Your payment was canceled. No charges were made. You can try again anytime.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGoBack}
              className="flex-1 py-3 px-6 rounded-xl bg-dark border-2 border-bright/30 text-bright font-semibold hover:border-bright/50 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <HiArrowLeft />
              Back to Pricing
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGoToDashboard}
              className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-bright to-purple text-white font-semibold hover:shadow-lg hover:shadow-purple/30 transition-all duration-300 flex items-center justify-center gap-2"
            >
              Go to Dashboard
              <HiArrowRight />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentCancel;

