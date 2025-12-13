import React, { memo, useCallback, useMemo, useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  HiAcademicCap, 
  HiGift, 
  HiBookOpen, 
  HiLightBulb,
  HiCheckCircle,
  HiStar,
  HiBadgeCheck,
  HiUserCircle,
  HiFire,
  HiTrendingUp,
  HiClock,
  HiArrowRight,
  HiChartBar,
  HiSparkles,
  HiCamera
} from 'react-icons/hi';
import UserHeader from '../../components/UserHeader';
import DashboardStats from '../../components/DashboardStats/DashboardStats';
import QuickLinkCard from '../../components/QuickLinkCard';
import ActivityItem from '../../components/ActivityItem';
import Footer from '../../components/Footer';
import { uploadAvatar, getMyProfile, getCurrentUser, getSubscriptionStatus } from '../../services/api';

const Dashboard = memo(() => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [avatar, setAvatar] = useState(null);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarError, setAvatarError] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);
  
  // Fetch user data on mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const [userResponse, profileResponse, subscriptionResponse] = await Promise.all([
          getCurrentUser().catch(() => null),
          getMyProfile().catch(() => null),
          getSubscriptionStatus().catch(() => null),
        ]);

        // Get user progress data
        if (userResponse?.data) {
          setUserData(userResponse.data);
        }

        // Get avatar from profile
        if (profileResponse?.data?.avatar) {
          const avatarUrl = profileResponse.data.avatar.startsWith('http') 
            ? profileResponse.data.avatar 
            : `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${profileResponse.data.avatar}`;
          setAvatar(avatarUrl);
        } else if (userResponse?.data?.avatar) {
          const avatarUrl = userResponse.data.avatar.startsWith('http') 
            ? userResponse.data.avatar 
            : `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${userResponse.data.avatar}`;
          setAvatar(avatarUrl);
        }

        // Get subscription status
        if (subscriptionResponse?.subscription) {
          setSubscriptionStatus(subscriptionResponse.subscription);
        }
      } catch (error) {
        console.error('Failed to load user data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  // Use real user data or fallback to defaults
  const userName = useMemo(() => userData?.name || 'Learner', [userData]);
  const userLevel = useMemo(() => userData?.level || 1, [userData]);
  const stats = useMemo(() => ({
    xp: userData?.xp || 0,
    streak: userData?.streak || 0,
    medals: userData?.medals?.length || 0,
    nextLevelXP: userData?.nextLevelXP || 100,
    rank: userData?.rank || 0,
  }), [userData]);

  const handleAvatarClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Image size must be less than 5MB');
      return;
    }

    setAvatarError(null);
    setAvatarLoading(true);

    try {
      // Show preview immediately
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatar(e.target?.result);
      };
      reader.readAsDataURL(file);

      // Upload to server
      const response = await uploadAvatar(file);
      if (response?.data?.avatar) {
        const avatarUrl = response.data.avatar.startsWith('http')
          ? response.data.avatar
          : `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${response.data.avatar}`;
        setAvatar(avatarUrl);
      }
    } catch (error) {
      console.error('Avatar upload error:', error);
      setAvatarError(error.message || 'Failed to upload avatar');
      // Revert to previous avatar on error
      setAvatar(null);
    } finally {
      setAvatarLoading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, []);

  const quickLinks = useMemo(() => [
    {
      icon: <HiLightBulb className="w-6 h-6" />,
      title: 'Take a Quiz',
      description: 'Test your knowledge and earn XP',
      path: '/quiz',
      gradient: 'from-amber-500 via-orange-500 to-red-500',
    },
    {
      icon: <HiAcademicCap className="w-6 h-6" />,
      title: 'Explore Colleges',
      description: 'Discover your dream universities',
      path: '/colleges',
      gradient: 'from-blue-500 via-indigo-500 to-purple-500',
    },
    {
      icon: <HiGift className="w-6 h-6" />,
      title: 'View Rewards',
      description: 'Check out available rewards',
      path: '/rewards',
      gradient: 'from-pink-500 via-rose-500 to-red-500',
    },
    {
      icon: <HiBookOpen className="w-6 h-6" />,
      title: 'Resources',
      description: 'Access learning materials',
      path: '/resources',
      gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    },
  ], []);

  // Recent activities - show only if there's real activity data
  // For now, show a message if no activities, or you can fetch from an API endpoint later
  const recentActivities = useMemo(() => {
    // If user has progress, show summary activities
    const activities = [];
    
    if (stats.xp > 0) {
      activities.push({
        icon: <HiStar className="w-5 h-5" />,
        title: 'XP Earned',
        description: `You have ${stats.xp} total XP points`,
        time: 'Current',
        xp: stats.xp,
      });
    }
    
    if (stats.streak > 0) {
      activities.push({
        icon: <HiFire className="w-5 h-5" />,
        title: 'Daily Streak',
        description: `${stats.streak} day${stats.streak !== 1 ? 's' : ''} streak active`,
        time: 'Current',
        xp: 0,
      });
    }
    
    if (stats.medals > 0) {
      activities.push({
        icon: <HiBadgeCheck className="w-5 h-5" />,
        title: 'Medals Earned',
        description: `You have earned ${stats.medals} medal${stats.medals !== 1 ? 's' : ''}`,
        time: 'Current',
        xp: 0,
      });
    }
    
    return activities;
  }, [stats]);

  // Achievements based on real user progress
  const achievements = useMemo(() => {
    const userMedals = userData?.medals || [];
    const hasMedals = userMedals.length > 0;
    const hasStreak = stats.streak >= 7;
    const hasXP = stats.xp >= 500;
    
    return [
      { 
        icon: <HiStar className="w-6 h-6" />, 
        title: 'Scholar', 
        earned: hasXP, 
        color: hasXP ? 'text-yellow-500' : 'text-gray-400', 
        gradient: hasXP ? 'from-yellow-400 to-amber-500' : 'from-gray-300 to-gray-400' 
      },
      { 
        icon: <HiFire className="w-6 h-6" />, 
        title: 'Streak Master', 
        earned: hasStreak, 
        color: hasStreak ? 'text-orange-500' : 'text-gray-400', 
        gradient: hasStreak ? 'from-orange-400 to-red-500' : 'from-gray-300 to-gray-400' 
      },
      { 
        icon: <HiBadgeCheck className="w-6 h-6" />, 
        title: 'Medal Collector', 
        earned: hasMedals, 
        color: hasMedals ? 'text-blue-500' : 'text-gray-400', 
        gradient: hasMedals ? 'from-blue-400 to-indigo-500' : 'from-gray-300 to-gray-400' 
      },
      { 
        icon: <HiAcademicCap className="w-6 h-6" />, 
        title: 'Level Up', 
        earned: userLevel >= 5, 
        color: userLevel >= 5 ? 'text-purple-500' : 'text-gray-400', 
        gradient: userLevel >= 5 ? 'from-purple-400 to-pink-500' : 'from-gray-300 to-gray-400' 
      },
    ];
  }, [userData, stats, userLevel]);

  // Daily goals based on real user progress
  const dailyGoals = useMemo(() => {
    const goals = [];
    
    // Goal 1: Maintain streak (based on actual streak)
    goals.push({
      label: 'Maintain Daily Streak',
      completed: stats.streak > 0,
      progress: Math.min((stats.streak / 7) * 100, 100), // Progress towards 7-day streak
    });
    
    // Goal 2: Earn XP (based on actual XP earned today - simplified)
    const xpProgress = stats.xp > 0 ? Math.min((stats.xp / 100) * 100, 100) : 0;
    goals.push({
      label: 'Earn XP Points',
      completed: stats.xp >= 50,
      progress: xpProgress,
    });
    
    // Goal 3: Level up progress
    const levelProgress = stats.nextLevelXP > 0 
      ? Math.min((stats.xp / stats.nextLevelXP) * 100, 100)
      : 0;
    goals.push({
      label: 'Progress to Next Level',
      completed: levelProgress >= 100,
      progress: levelProgress,
    });
    
    return goals;
  }, [stats]);

  const handleQuickLinkClick = useCallback((path) => {
    navigate(path);
  }, [navigate]);

  const handleContinueLearning = useCallback(() => {
    navigate('/quiz');
  }, [navigate]);

  const xpProgress = useMemo(() => {
    return Math.min((stats.xp / stats.nextLevelXP) * 100, 100);
  }, [stats.xp, stats.nextLevelXP]);

  const containerVariants = useMemo(() => ({
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  }), []);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-dark relative overflow-hidden flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-bright border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-light font-semibold">Loading your progress...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark relative overflow-hidden">
      {/* Subtle Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-bright/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-bright/3 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <UserHeader />
      <main className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-12 text-light" aria-label="Dashboard main content">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-7xl mx-auto space-y-8 sm:space-y-10"
        >
          {/* Professional Welcome Section */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
            className="relative group"
            aria-label="Welcome section"
          >
            <div className="relative bg-dark-light backdrop-blur-xl rounded-2xl p-8 sm:p-10 md:p-12 lg:p-16 text-light overflow-hidden border border-bright/20 shadow-2xl">
              {/* Subtle Background Pattern */}
              <div className="absolute inset-0 opacity-5">
                <div className="absolute -top-20 -right-20 w-96 h-96 bg-bright rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-purple rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
              </div>
              
              <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                <div className="flex-1 w-full">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="flex flex-wrap items-center gap-3 mb-6"
                  >
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="px-5 py-2.5 bg-bright/10 backdrop-blur-md border border-bright/30 rounded-xl flex items-center gap-2.5 shadow-lg hover:bg-bright/15 transition-colors"
                    >
                      <HiSparkles className="w-5 h-5 text-bright" />
                      <span className="text-sm font-bold text-light">Level {userLevel}</span>
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="px-5 py-2.5 bg-purple/10 backdrop-blur-md border border-purple/30 rounded-xl flex items-center gap-2.5 shadow-lg hover:bg-purple/15 transition-colors"
                    >
                      <HiTrendingUp className="w-5 h-5 text-purple" />
                      <span className="text-sm font-bold text-light">Rank #{stats.rank}</span>
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="px-5 py-2.5 bg-bright/10 backdrop-blur-md border border-bright/30 rounded-xl flex items-center gap-2.5 shadow-lg hover:bg-bright/15 transition-colors"
                    >
                      <HiFire className="w-5 h-5 text-bright" />
                      <span className="text-sm font-bold text-light">{stats.streak} Day Streak</span>
                    </motion.div>
                  </motion.div>
                  
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.3 }}
                    className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold mb-4 sm:mb-6 leading-tight text-light"
                  >
                    Welcome back,<br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-bright via-purple to-bright">
                      {userName}
                    </span>
                  </motion.h1>
                  
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.4 }}
                    className="text-lg sm:text-xl md:text-2xl text-light/80 mb-8 sm:mb-10 max-w-2xl leading-relaxed"
                  >
                    Continue your learning journey. Every step forward brings you closer to excellence.
                  </motion.p>
                  
                  {/* Enhanced XP Progress Bar */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.5 }}
                    className="max-w-2xl w-full"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-base sm:text-lg font-semibold text-light">Progress to Level {userLevel + 1}</span>
                      <span className="text-base sm:text-lg font-bold text-bright">{stats.xp.toLocaleString()} / {stats.nextLevelXP.toLocaleString()} XP</span>
                    </div>
                    <div className="w-full bg-dark/60 backdrop-blur-sm rounded-full h-4 sm:h-5 overflow-hidden border border-bright/20 shadow-2xl">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${xpProgress}%` }}
                        transition={{ duration: 1.5, delay: 0.7, ease: [0.23, 1, 0.32, 1] }}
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
                  </motion.div>
                </div>
                
                {/* Premium Avatar with Upload Functionality */}
                <div className="hidden lg:flex items-center justify-center flex-shrink-0">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ duration: 0.7, delay: 0.6, type: "spring" }}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="relative group cursor-pointer"
                    onClick={handleAvatarClick}
                  >
                    {/* Hidden file input */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      aria-label="Upload avatar"
                    />
                    
                    <div className="absolute inset-0 bg-gradient-to-br from-bright to-purple rounded-3xl blur-2xl opacity-30 animate-pulse"></div>
                    <div className="relative w-32 h-32 rounded-3xl bg-gradient-to-br from-bright/20 to-purple/20 backdrop-blur-xl border-2 border-bright/40 flex items-center justify-center shadow-2xl overflow-hidden">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt="User avatar"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <HiUserCircle className="w-24 h-24 text-light/60" />
                      )}
                      
                      {/* Realistic Camera Button - Always Visible in Bottom Right */}
                      <motion.button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAvatarClick();
                        }}
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.95 }}
                        className="absolute bottom-1 right-1 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-2xl border-2 border-white/50 z-20 group/camera"
                        aria-label="Upload photo"
                      >
                        {/* Camera Icon SVG */}
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="text-light group-hover/camera:text-bright transition-colors"
                        >
                          {/* Camera Body */}
                          <rect
                            x="4"
                            y="7"
                            width="16"
                            height="12"
                            rx="2"
                            fill="currentColor"
                            fillOpacity="0.9"
                          />
                          {/* Camera Lens */}
                          <circle
                            cx="12"
                            cy="13"
                            r="3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                          />
                          <circle
                            cx="12"
                            cy="13"
                            r="2"
                            fill="rgba(245, 247, 250, 0.3)"
                          />
                          <circle
                            cx="12"
                            cy="13"
                            r="1"
                            fill="rgba(10, 15, 45, 0.4)"
                          />
                          {/* Flash */}
                          <rect
                            x="15"
                            y="8"
                            width="3"
                            height="2"
                            rx="0.5"
                            fill="currentColor"
                            fillOpacity="0.8"
                          />
                          {/* Viewfinder */}
                          <rect
                            x="6"
                            y="8"
                            width="4"
                            height="3"
                            rx="0.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                          />
                          {/* Shutter Button */}
                          <circle
                            cx="12"
                            cy="6"
                            r="1.5"
                            fill="currentColor"
                            fillOpacity="0.9"
                          />
                        </svg>
                      </motion.button>
                      
                      {/* Hover overlay for better visibility */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 rounded-3xl"></div>
                      
                      {/* Loading overlay */}
                      {avatarLoading && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-30 rounded-3xl">
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full"
                          />
                        </div>
                      )}
                      
                      {/* Error indicator */}
                      {avatarError && (
                        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-red-500 text-white text-xs px-2 py-1 rounded-full whitespace-nowrap z-30 shadow-lg">
                          {avatarError}
                        </div>
                      )}
                    </div>
                    
                    {/* Tooltip */}
                    <div                         className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 bg-dark-light text-light text-xs px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap pointer-events-none z-10 border border-bright/20">
                      Click to upload photo
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Progress Overview */}
          <DashboardStats 
            xp={stats.xp}
            streak={stats.streak}
            medals={stats.medals}
            nextLevelXP={stats.nextLevelXP}
          />

          {/* Professional Daily Goals Section */}
          <motion.section
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2, type: "spring" }}
            aria-label="Daily goals"
          >
            <div className="relative group">
              <div className="relative bg-dark-light backdrop-blur-xl rounded-2xl p-8 sm:p-10 md:p-12 border border-bright/20 shadow-2xl">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-light flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-bright to-purple flex items-center justify-center shadow-xl">
                      <HiClock className="w-7 h-7 text-light" />
                    </div>
                    <span>Daily Goals</span>
                  </h2>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="px-6 py-3 bg-bright/10 rounded-xl border-2 border-bright/30 shadow-lg"
                  >
                    <span className="text-sm font-bold text-light">
                      {dailyGoals.filter(g => g.completed).length} / {dailyGoals.length} completed
                    </span>
                  </motion.div>
                </div>
                <div className="space-y-4">
                  {dailyGoals.map((goal, index) => (
                    <motion.div
                      key={goal.label}
                      initial={{ opacity: 0, x: -30, scale: 0.95 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      transition={{ duration: 0.5, delay: 0.3 + index * 0.1, type: "spring" }}
                      whileHover={{ scale: 1.02, x: 8, boxShadow: "0 20px 40px rgba(31, 182, 255, 0.2)" }}
                      className="flex items-center gap-5 p-5 sm:p-6 rounded-2xl bg-dark border-2 border-bright/10 hover:border-bright/30 transition-all duration-300 cursor-pointer group"
                    >
                      <motion.div
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.5 }}
                        className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                          goal.completed 
                            ? 'bg-gradient-to-br from-bright to-purple' 
                            : 'bg-dark-light border border-bright/20'
                        }`}
                      >
                        {goal.completed ? (
                          <HiCheckCircle className="w-6 h-6 text-light" />
                        ) : (
                          <div className="w-4 h-4 rounded-full bg-bright/40"></div>
                        )}
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-base sm:text-lg font-bold ${
                            goal.completed ? 'text-light' : 'text-light/70'
                          }`}>
                            {goal.label}
                          </span>
                          <span className="text-sm font-extrabold text-bright ml-3 flex-shrink-0">{goal.progress}%</span>
                        </div>
                        <div className="w-full bg-dark rounded-full h-3 overflow-hidden shadow-inner border border-bright/10">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${goal.progress}%` }}
                            transition={{ duration: 1, delay: 0.4 + index * 0.1, ease: [0.23, 1, 0.32, 1] }}
                            className={`h-full rounded-full shadow-lg ${
                              goal.completed 
                                ? 'bg-gradient-to-r from-bright to-purple' 
                                : 'bg-gradient-to-r from-bright/60 via-purple/60 to-bright/60'
                            }`}
                          >
                            <motion.div
                              animate={{
                                x: ['-100%', '100%'],
                              }}
                              transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: 'linear',
                              }}
                              className="absolute inset-0 bg-gradient-to-r from-transparent via-light/20 to-transparent"
                            />
                          </motion.div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.section>

          {/* Professional Quick Access Section */}
          <section aria-label="Quick access links">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center justify-between mb-8"
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-light flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-bright to-purple flex items-center justify-center shadow-xl">
                  <HiSparkles className="w-7 h-7 text-light" />
                </div>
                <span>Quick Access</span>
              </h2>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {quickLinks.map((link, index) => (
                <motion.div
                  key={link.title}
                  initial={{ opacity: 0, y: 30, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.1 * (index + 1), type: "spring" }}
                  whileHover={{ y: -12, scale: 1.03, rotate: 1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleQuickLinkClick(link.path)}
                  className="relative group cursor-pointer"
                >
                  <div className="relative bg-dark-light backdrop-blur-sm rounded-2xl p-6 sm:p-8 border-2 border-bright/10 hover:border-bright/40 transition-all duration-300">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <motion.div
                        whileHover={{ scale: 1.15, rotate: 5 }}
                        className="w-16 h-16 rounded-2xl bg-gradient-to-br from-bright to-purple flex items-center justify-center text-light shadow-xl"
                      >
                        {link.icon}
                      </motion.div>
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold text-light mb-2 group-hover:text-bright transition-colors">
                          {link.title}
                        </h3>
                        <p className="text-sm text-light/70 leading-relaxed">{link.description}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Professional Achievements Section */}
          <motion.section
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3, type: "spring" }}
            aria-label="Achievements"
          >
            <div className="relative group">
              <div className="relative bg-dark-light backdrop-blur-xl rounded-2xl p-8 sm:p-10 md:p-12 border border-bright/20 shadow-2xl">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-light mb-8 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-bright to-purple flex items-center justify-center shadow-xl">
                    <HiStar className="w-7 h-7 text-light" />
                  </div>
                  <span>Achievements</span>
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-5">
                  {achievements.map((achievement, index) => (
                    <motion.div
                      key={achievement.title}
                      initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      transition={{ duration: 0.6, delay: 0.4 + index * 0.1, type: "spring" }}
                      whileHover={{ 
                        scale: 1.15, 
                        y: -12,
                        rotate: achievement.earned ? 5 : 0,
                        boxShadow: achievement.earned ? "0 25px 50px rgba(99, 102, 241, 0.4)" : "0 15px 30px rgba(0, 0, 0, 0.15)"
                      }}
                      whileTap={{ scale: 0.95 }}
                      className={`relative p-6 sm:p-8 rounded-2xl border-2 transition-all duration-300 cursor-pointer overflow-hidden ${
                        achievement.earned 
                          ? 'bg-dark border-bright/40 shadow-xl' 
                          : 'bg-dark-light border-bright/10 opacity-70 hover:opacity-90'
                      }`}
                    >
                      {achievement.earned && (
                        <div className="absolute inset-0 bg-gradient-to-br from-bright/10 to-purple/10"></div>
                      )}
                      <div className="relative z-10 flex flex-col items-center">
                        <motion.div
                          animate={achievement.earned ? {
                            rotate: [0, 10, -10, 0],
                          } : {}}
                          transition={{ duration: 2, repeat: Infinity, delay: index * 0.3 }}
                          className={`mb-4 ${achievement.earned ? 'text-bright' : 'text-light/40'}`}
                        >
                          <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
                            {achievement.icon}
                          </div>
                        </motion.div>
                        <p className={`text-center text-sm sm:text-base font-bold ${
                          achievement.earned ? 'text-light' : 'text-light/50'
                        }`}>
                          {achievement.title}
                        </p>
                        {achievement.earned && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.5 + index * 0.1, type: "spring" }}
                            className="mt-3 w-6 h-6 rounded-full bg-gradient-to-br from-bright to-purple flex items-center justify-center shadow-lg"
                          >
                            <HiCheckCircle className="w-4 h-4 text-light" />
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.section>

          {/* Professional Recent Activity Section */}
          <section aria-label="Recent activity">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-8"
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-light flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-bright to-purple flex items-center justify-center shadow-xl">
                  <HiChartBar className="w-7 h-7 text-light" />
                </div>
                <span>Recent Activity</span>
              </h2>
            </motion.div>
            <div className="relative group">
              <div className="relative bg-dark-light backdrop-blur-xl rounded-2xl p-8 sm:p-10 md:p-12 border border-bright/20 shadow-2xl">
                {recentActivities.length > 0 ? (
                  <div className="space-y-4">
                    {recentActivities.map((activity, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 * index, type: "spring" }}
                        whileHover={{ scale: 1.02, x: 12 }}
                      >
                        <ActivityItem
                          icon={activity.icon}
                          title={activity.title}
                          description={activity.description}
                          time={activity.time}
                          xp={activity.xp}
                          delay={0.1 * index}
                        />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <HiChartBar className="w-16 h-16 text-light/20 mx-auto mb-4" />
                    <p className="text-light/70 text-lg font-semibold">No recent activity</p>
                    <p className="text-light/50 text-sm mt-2">Start taking quizzes to see your activity here!</p>
                  </div>
                )}
                <motion.button
                  whileHover={{ scale: 1.03, y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleQuickLinkClick('/dashboard')}
                  className="mt-8 w-full py-4 text-base sm:text-lg font-bold text-light bg-gradient-to-r from-bright to-purple rounded-2xl hover:from-bright-light hover:to-purple-light transition-all duration-300 flex items-center justify-center gap-3 shadow-2xl hover:shadow-3xl hover:shadow-bright/40 min-h-[56px] relative overflow-hidden group"
                  aria-label="View all activity"
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    initial={{ x: '-100%' }}
                    whileHover={{ x: '100%' }}
                    transition={{ duration: 0.8 }}
                  />
                  <span className="relative z-10">View All Activity</span>
                  <motion.div
                    animate={{ x: [0, 6, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="relative z-10"
                  >
                    <HiArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
                  </motion.div>
                </motion.button>
              </div>
            </div>
          </section>

          {/* Professional Motivational Banner */}
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="w-full -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8"
            aria-label="Motivational banner"
          >
            <div className="relative group">
              <div className="relative bg-dark-light backdrop-blur-xl rounded-2xl p-10 sm:p-12 md:p-16 lg:p-20 text-center text-light overflow-hidden border border-bright/20 shadow-2xl">
                {/* Subtle Background */}
                <div className="absolute inset-0 opacity-5">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-bright rounded-full blur-3xl animate-pulse"></div>
                  <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                </div>
                
                <div className="relative z-10">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                    className="inline-flex items-center gap-3 px-6 py-3 bg-bright/10 backdrop-blur-md border border-bright/30 rounded-xl mb-6 sm:mb-8 shadow-xl"
                  >
                    <HiFire className="w-6 h-6 text-bright" />
                    <span className="text-sm sm:text-base font-bold text-light">{stats.streak} Day Streak!</span>
                  </motion.div>
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.6 }}
                    className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 sm:mb-6 leading-tight px-2 text-light"
                  >
                    Stay consistent — earn XP every day and climb the leaderboard!
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.7 }}
                    className="text-base sm:text-lg md:text-xl lg:text-2xl text-light/80 mb-8 sm:mb-10 md:mb-12 max-w-3xl mx-auto px-2 sm:px-4 leading-relaxed"
                  >
                    Your daily progress matters. Every quiz, every lesson, every achievement brings you closer to your goals.
                  </motion.p>
                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.8 }}
                    whileHover={{ scale: 1.05, boxShadow: '0 25px 50px -10px rgba(31, 182, 255, 0.4)' }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleContinueLearning}
                    className="w-full sm:w-auto px-10 sm:px-12 md:px-16 py-4 sm:py-5 md:py-6 bg-gradient-to-r from-bright to-purple text-light font-extrabold rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-bright/50 text-base sm:text-lg md:text-xl flex items-center justify-center gap-3 mx-auto min-h-[56px] group relative overflow-hidden"
                    aria-label="Continue learning"
                  >
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-light/20 to-transparent"
                      initial={{ x: '-100%' }}
                      whileHover={{ x: '100%' }}
                      transition={{ duration: 0.6 }}
                    />
                    <span className="relative z-10">Continue Learning</span>
                    <motion.div
                      animate={{ x: [0, 6, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="relative z-10"
                    >
                      <HiArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
                    </motion.div>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Premium Upgrade Banner - Only show if not premium */}
          {subscriptionStatus && !subscriptionStatus.hasActiveSubscription && (
            <motion.section
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative group"
            >
              <div className="relative bg-gradient-to-r from-purple/20 via-dark-light to-bright/20 backdrop-blur-xl rounded-2xl p-6 sm:p-8 border-2 border-purple/30 shadow-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-purple/10 to-bright/10 opacity-50"></div>
                <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                    >
                      <HiSparkles className="text-4xl text-purple" />
                    </motion.div>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold text-light mb-1">
                        Unlock Premium Features
                      </h3>
                      <p className="text-light/70 text-sm sm:text-base">
                        Get unlimited access to all quizzes, simulations, and exclusive resources
                      </p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate('/pricing')}
                    className="px-6 py-3 bg-gradient-to-r from-purple to-bright text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 whitespace-nowrap"
                  >
                    <HiStar className="w-5 h-5" />
                    Upgrade Now
                  </motion.button>
                </div>
              </div>
            </motion.section>
          )}

        </motion.div>
      </main>
      <Footer />
    </div>
  );
});

Dashboard.displayName = 'Dashboard';

export default Dashboard;
