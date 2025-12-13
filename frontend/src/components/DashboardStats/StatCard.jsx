import { memo } from 'react';
import { motion } from 'framer-motion';

const StatCard = memo(({ icon, value, label, progress, delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
      whileHover={{ scale: 1.05, y: -8, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}
      className="relative group"
    >
      <div className="relative bg-dark-light backdrop-blur-sm rounded-2xl p-6 sm:p-8 md:p-10 transition-all duration-300 cursor-default border-2 border-bright/10 hover:border-bright/40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-bright/0 to-purple/0 group-hover:from-bright/10 group-hover:to-purple/10 transition-all duration-300"></div>
        
        <div className="relative z-10">
          <div className="flex items-center space-x-4 mb-6">
            <motion.div
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.6 }}
              className="text-4xl sm:text-5xl md:text-6xl flex-shrink-0"
            >
              {icon}
            </motion.div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-light/60 uppercase tracking-wider mb-2">{label}</p>
              <p className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-light leading-tight">{value}</p>
            </div>
          </div>
          
          {progress !== undefined && (
            <div className="mt-6">
              <div className="w-full bg-dark rounded-full h-3 sm:h-4 overflow-hidden shadow-inner border border-bright/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ delay: delay + 0.4, duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
                  className="h-full bg-gradient-to-r from-bright via-purple to-bright rounded-full relative overflow-hidden shadow-lg"
                >
                  <motion.div
                    animate={{
                      x: ['-100%', '100%'],
                    }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-light/30 to-transparent"
                  />
                </motion.div>
              </div>
              <div className="flex items-center justify-between mt-3">
                <p className="text-xs sm:text-sm font-bold text-light/60">Progress</p>
                <p className="text-xs sm:text-sm font-extrabold text-bright">{progress}%</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
});

StatCard.displayName = 'StatCard';

export default StatCard;
