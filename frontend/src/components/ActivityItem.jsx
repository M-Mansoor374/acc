import React, { memo } from 'react';
import { motion } from 'framer-motion';

const ActivityItem = memo(({ icon, title, description, time, xp, delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -30, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ delay, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      whileHover={{ scale: 1.02, x: 8, boxShadow: "0 20px 40px rgba(59, 130, 246, 0.15)" }}
      className="relative group bg-gradient-to-r from-gray-50 via-blue-50/40 to-indigo-50/30 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5 hover:shadow-xl transition-all duration-300 border-2 border-gray-200/60 hover:border-blue-400/60 overflow-hidden"
      aria-label={title}
    >
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-50/0 to-indigo-50/0 group-hover:from-blue-50/50 group-hover:to-indigo-50/50 transition-all duration-300"></div>
      
      <div className="relative z-10 flex items-center gap-4 sm:gap-5 flex-1 min-w-0 w-full sm:w-auto">
        <motion.div
          whileHover={{ rotate: 360, scale: 1.1 }}
          transition={{ duration: 0.5 }}
          className="flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg"
          aria-hidden="true"
        >
          <div className="w-6 h-6 sm:w-7 sm:h-7">
            {icon}
          </div>
        </motion.div>
        <div className="flex-1 min-w-0">
          <p className="text-sm sm:text-base font-bold text-gray-900 mb-1 truncate">{title}</p>
          <p className="text-xs sm:text-sm text-gray-600 mb-1">{description}</p>
          <p className="text-xs text-gray-500">{time}</p>
        </div>
      </div>
      {xp && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: delay + 0.2, type: "spring" }}
          whileHover={{ scale: 1.1 }}
          className="relative z-10 flex-shrink-0 ml-auto sm:ml-0"
        >
          <span className="inline-flex items-center px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 text-white shadow-lg">
            +{xp} XP
          </span>
        </motion.div>
      )}
    </motion.div>
  );
});

ActivityItem.displayName = 'ActivityItem';

export default ActivityItem;
