import React, { memo, useCallback } from 'react';
import { motion } from 'framer-motion';

const QuickLinkCard = memo(({ icon, title, description, delay = 0, onClick }) => {
  const handleClick = useCallback(() => {
    if (onClick) {
      onClick();
    }
  }, [onClick]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
      whileHover={{ y: -12, scale: 1.03, rotate: 1 }}
      whileTap={{ scale: 0.97 }}
      onClick={handleClick}
      className="relative group cursor-pointer"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      aria-label={`${title}: ${description}`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-xl transform group-hover:shadow-2xl transition-shadow duration-300"></div>
      <div className="relative bg-white/90 backdrop-blur-sm rounded-3xl p-6 sm:p-8 border-2 border-gray-200/60 hover:border-blue-300/60 transition-all duration-300 overflow-hidden">
        {/* Gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/0 to-indigo-50/0 group-hover:from-blue-50/60 group-hover:to-indigo-50/60 transition-all duration-300"></div>
        
        <div className="relative z-10 flex flex-col items-center text-center space-y-5">
          <motion.div
            whileHover={{ scale: 1.2, rotate: 10 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-xl group-hover:shadow-2xl"
          >
            {icon}
          </motion.div>
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
              {title}
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">{description}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
});

QuickLinkCard.displayName = 'QuickLinkCard';

export default QuickLinkCard;
