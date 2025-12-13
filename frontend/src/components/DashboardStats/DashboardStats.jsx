import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import StatCard from './StatCard';

const DashboardStats = memo(({ xp = 0, streak = 0, medals = 0, nextLevelXP = 100 }) => {
  const xpProgress = useMemo(() => {
    if (!nextLevelXP || nextLevelXP === 0) return 0;
    return Math.min((xp / nextLevelXP) * 100, 100);
  }, [xp, nextLevelXP]);

  return (
    <section className="w-full">
      <motion.h2
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="text-xl sm:text-2xl font-bold text-light mb-6 flex items-center gap-3"
      >
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-bright to-purple flex items-center justify-center shadow-lg">
          <span className="text-light text-lg">📊</span>
        </div>
        <span>Your Progress Overview</span>
      </motion.h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {/* XP Points Card */}
        <StatCard
          icon={
            <span className="text-3xl" role="img" aria-label="XP Points">
              ⭐
            </span>
          }
          value={xp.toLocaleString()}
          label="XP Points"
          progress={xpProgress}
          delay={0.1}
        />

        {/* Daily Streaks Card */}
        <StatCard
          icon={
            <span className="text-3xl" role="img" aria-label="Daily Streak">
              🔥
            </span>
          }
          value={`${streak} ${streak === 1 ? 'day' : 'days'}`}
          label="Daily Streak"
          delay={0.2}
        />

        {/* Medals Card */}
        <StatCard
          icon={
            <span className="text-3xl" role="img" aria-label="Medals">
              🏅
            </span>
          }
          value={medals}
          label="Medals Earned"
          delay={0.3}
        />
      </div>
    </section>
  );
});

DashboardStats.displayName = 'DashboardStats';

export default DashboardStats;

