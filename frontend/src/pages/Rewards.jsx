import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiGift,
  HiClock,
  HiCheckCircle,
  HiXCircle,
  HiFilter,
  HiRefresh,
  HiSparkles,
  HiTrendingUp,
  HiDocumentText,
  HiUserGroup,
  HiAcademicCap,
  HiCash,
  HiStar,
  HiFire,
  HiArrowRight,
  HiBadgeCheck,
} from 'react-icons/hi';
import UserHeader from '../components/UserHeader';
import Footer from '../components/Footer';
import { getCurrentUser, getUserRewardPoints, getRewardHistory, getRedeemableRewards, redeemReward } from '../services/api';

const Rewards = () => {
  const [user, setUser] = useState(null);
  const [rewardPoints, setRewardPoints] = useState(0);
  const [rewardHistory, setRewardHistory] = useState([]);
  const [redeemableRewards, setRedeemableRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedReward, setSelectedReward] = useState(null);
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [redeeming, setRedeeming] = useState(false);

  // Fetch user data
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await getCurrentUser();
        if (response?.data) {
          setUser(response.data);
        }
      } catch (err) {
        console.error('Failed to fetch user:', err);
      }
    };
    fetchUser();
  }, []);

  // Fetch reward points
  const fetchRewardPoints = useCallback(async () => {
    if (!user?._id) return;
    try {
      const response = await getUserRewardPoints(user._id);
      if (response?.success && response?.data) {
        setRewardPoints(response.data.totalPoints || response.data.points || 0);
      }
    } catch (err) {
      console.error('Failed to fetch reward points:', err);
      setError('Failed to load reward points');
    }
  }, [user]);

  // Fetch reward history
  const fetchRewardHistory = useCallback(async () => {
    if (!user?._id) return;
    try {
      setHistoryLoading(true);
      const response = await getRewardHistory(user._id);
      if (response?.success && response?.data) {
        setRewardHistory(response.data || []);
      } else {
        setRewardHistory([]);
      }
    } catch (err) {
      console.error('Failed to fetch reward history:', err);
      setError('Failed to load reward history');
      setRewardHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, [user]);

  // Fetch redeemable rewards
  const fetchRedeemableRewards = useCallback(async () => {
    try {
      setRedeemLoading(true);
      const response = await getRedeemableRewards();
      if (response?.success && response?.data) {
        setRedeemableRewards(response.data || []);
      } else {
        setRedeemableRewards([]);
      }
    } catch (err) {
      console.error('Failed to fetch redeemable rewards:', err);
      setError('Failed to load redeemable rewards');
      setRedeemableRewards([]);
    } finally {
      setRedeemLoading(false);
    }
  }, []);

  // Initial data fetch
  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([
          fetchRewardPoints(),
          fetchRewardHistory(),
          fetchRedeemableRewards(),
        ]);
      } catch (err) {
        setError('Failed to load rewards data');
      } finally {
        setLoading(false);
      }
    };

    if (user?._id) {
      fetchAllData();
    }
  }, [user, fetchRewardPoints, fetchRewardHistory, fetchRedeemableRewards]);

  // Get unique categories from history and redeemable rewards
  const categories = useMemo(() => {
    const historyCategories = rewardHistory.map((item) => item.category || item.source || 'other').filter(Boolean);
    const redeemableCategories = redeemableRewards.map((item) => item.category || 'other').filter(Boolean);
    const allCategories = [...new Set([...historyCategories, ...redeemableCategories])];
    
    const categoryMap = {
      referral: 'Referral',
      quiz: 'Quiz',
      'document upload': 'Document Upload',
      'document_upload': 'Document Upload',
      'manual reward': 'Manual Reward',
      manual_reward: 'Manual Reward',
      other: 'Other',
    };

    return [
      { id: 'all', label: 'All Categories' },
      ...allCategories.map((cat) => ({
        id: cat.toLowerCase(),
        label: categoryMap[cat.toLowerCase()] || cat.charAt(0).toUpperCase() + cat.slice(1),
      })),
    ];
  }, [rewardHistory, redeemableRewards]);

  // Filter reward history by category
  const filteredHistory = useMemo(() => {
    if (selectedCategory === 'all') return rewardHistory;
    return rewardHistory.filter(
      (item) =>
        (item.category || item.source || 'other').toLowerCase() === selectedCategory.toLowerCase(),
    );
  }, [rewardHistory, selectedCategory]);

  // Filter redeemable rewards by category
  const filteredRedeemable = useMemo(() => {
    if (selectedCategory === 'all') return redeemableRewards;
    return redeemableRewards.filter(
      (item) => (item.category || 'other').toLowerCase() === selectedCategory.toLowerCase(),
    );
  }, [redeemableRewards, selectedCategory]);

  // Handle redeem button click
  const handleRedeemClick = (reward) => {
    if (rewardPoints < reward.requiredPoints) {
      setError(`You need ${reward.requiredPoints} points to redeem this reward. You have ${rewardPoints} points.`);
      setTimeout(() => setError(null), 5000);
      return;
    }
    setSelectedReward(reward);
    setShowRedeemModal(true);
  };

  // Handle redemption confirmation
  const handleRedeemConfirm = async () => {
    if (!selectedReward || !user?._id) return;

    try {
      setRedeeming(true);
      setError(null);
      const response = await redeemReward(selectedReward._id || selectedReward.id, user._id);
      
      if (response?.success) {
        setSuccessMessage(`Successfully redeemed "${selectedReward.title}"!`);
        setShowRedeemModal(false);
        setSelectedReward(null);
        
        // Refresh data
        await Promise.all([
          fetchRewardPoints(),
          fetchRewardHistory(),
          fetchRedeemableRewards(),
        ]);
        
        setTimeout(() => setSuccessMessage(null), 5000);
      } else {
        throw new Error(response?.message || 'Redemption failed');
      }
    } catch (err) {
      setError(err.message || 'Failed to redeem reward. Please try again.');
      setTimeout(() => setError(null), 5000);
    } finally {
      setRedeeming(false);
    }
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    const cat = (category || '').toLowerCase();
    if (cat.includes('referral')) return <HiUserGroup className="h-5 w-5" />;
    if (cat.includes('quiz')) return <HiAcademicCap className="h-5 w-5" />;
    if (cat.includes('document')) return <HiDocumentText className="h-5 w-5" />;
    if (cat.includes('manual')) return <HiCash className="h-5 w-5" />;
    return <HiGift className="h-5 w-5" />;
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-dark bg-gradient-to-br from-dark via-dark-light to-dark-light">
      <UserHeader />
      <main className="flex flex-1 flex-col px-3 sm:px-4 md:px-6 py-6 sm:py-8 md:py-12">
        <div className="mx-auto w-full max-w-7xl">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-2">
              Rewards
            </h1>
            <p className="text-light/70 text-sm sm:text-base">
              Track your points, view history, and redeem rewards
            </p>
          </motion.div>

          {/* Toast Notifications */}
          <AnimatePresence>
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mb-6 rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-4 py-3 text-emerald-100 flex items-center justify-between shadow-lg shadow-emerald-500/20"
              >
                <div className="flex items-center gap-2">
                  <HiCheckCircle className="h-5 w-5" />
                  <span className="font-semibold">{successMessage}</span>
                </div>
                <button
                  onClick={() => setSuccessMessage(null)}
                  className="hover:bg-emerald-500/30 rounded p-1 transition"
                >
                  <HiXCircle className="h-5 w-5" />
                </button>
              </motion.div>
            )}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/20 px-4 py-3 text-rose-100 flex items-center justify-between shadow-lg shadow-rose-500/20"
              >
                <div className="flex items-center gap-2">
                  <HiXCircle className="h-5 w-5" />
                  <span className="font-semibold">{error}</span>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="hover:bg-rose-500/30 rounded p-1 transition"
                >
                  <HiXCircle className="h-5 w-5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Statistics Cards */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse rounded-2xl bg-dark-light h-32"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {/* Total Points Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-2xl border border-bright/30 bg-gradient-to-br from-bright/10 via-bright/5 to-transparent p-6 shadow-xl shadow-bright/20 backdrop-blur-sm group hover:border-bright/50 transition-all"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-bright/10 rounded-full blur-3xl"></div>
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-xl bg-bright/20 border border-bright/30">
                      <HiSparkles className="h-6 w-6 text-bright" />
                    </div>
                    <motion.button
                      onClick={() => {
                        fetchRewardPoints();
                        fetchRewardHistory();
                        fetchRedeemableRewards();
                      }}
                      whileHover={{ scale: 1.1, rotate: 180 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-2 rounded-lg bg-dark-light/50 hover:bg-dark-light transition"
                    >
                      <HiRefresh className="h-4 w-4 text-bright" />
                    </motion.button>
                  </div>
                  <p className="text-bright/80 text-xs font-semibold uppercase tracking-wider mb-2">
                    Total Points
                  </p>
                  <p className="text-3xl sm:text-4xl font-bold text-white mb-1">
                    {rewardPoints.toLocaleString()}
                  </p>
                  <p className="text-bright/60 text-xs">Available to redeem</p>
                </div>
              </motion.div>

              {/* Total Earned Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="relative overflow-hidden rounded-2xl border border-purple/30 bg-gradient-to-br from-purple/10 via-purple/5 to-transparent p-6 shadow-xl shadow-purple/20 backdrop-blur-sm group hover:border-purple/50 transition-all"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple/10 rounded-full blur-3xl"></div>
                <div className="relative">
                  <div className="p-3 rounded-xl bg-purple/20 border border-purple/30 mb-4 w-fit">
                    <HiTrendingUp className="h-6 w-6 text-purple-light" />
                  </div>
                  <p className="text-purple-light/80 text-xs font-semibold uppercase tracking-wider mb-2">
                    Total Earned
                  </p>
                  <p className="text-3xl sm:text-4xl font-bold text-white mb-1">
                    {rewardHistory
                      .filter((item) => item.type === 'earn')
                      .reduce((sum, item) => sum + (item.pointsEarned || item.points || 0), 0)
                      .toLocaleString()}
                  </p>
                  <p className="text-purple-light/60 text-xs">{filteredHistory.filter((item) => item.type === 'earn').length} transactions</p>
                </div>
              </motion.div>

              {/* Total Redeemed Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent p-6 shadow-xl shadow-emerald-500/20 backdrop-blur-sm group hover:border-emerald-500/50 transition-all"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
                <div className="relative">
                  <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 mb-4 w-fit">
                    <HiGift className="h-6 w-6 text-emerald-300" />
                  </div>
                  <p className="text-emerald-300/80 text-xs font-semibold uppercase tracking-wider mb-2">
                    Total Redeemed
                  </p>
                  <p className="text-3xl sm:text-4xl font-bold text-white mb-1">
                    {Math.abs(
                      rewardHistory
                        .filter((item) => item.type === 'redeem')
                        .reduce((sum, item) => sum + (item.points || 0), 0)
                    ).toLocaleString()}
                  </p>
                  <p className="text-emerald-300/60 text-xs">{filteredHistory.filter((item) => item.type === 'redeem').length} redemptions</p>
                </div>
              </motion.div>

              {/* Available Rewards Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="relative overflow-hidden rounded-2xl border border-yellow-500/30 bg-gradient-to-br from-yellow-500/10 via-yellow-500/5 to-transparent p-6 shadow-xl shadow-yellow-500/20 backdrop-blur-sm group hover:border-yellow-500/50 transition-all"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-3xl"></div>
                <div className="relative">
                  <div className="p-3 rounded-xl bg-yellow-500/20 border border-yellow-500/30 mb-4 w-fit">
                    <HiStar className="h-6 w-6 text-yellow-300" />
                  </div>
                  <p className="text-yellow-300/80 text-xs font-semibold uppercase tracking-wider mb-2">
                    Available Rewards
                  </p>
                  <p className="text-3xl sm:text-4xl font-bold text-white mb-1">
                    {filteredRedeemable.length}
                  </p>
                  <p className="text-yellow-300/60 text-xs">Ready to redeem</p>
                </div>
              </motion.div>
            </div>
          )}

          {/* Category Filter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6 flex flex-wrap gap-2"
          >
            {categories.map((category) => (
              <motion.button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`px-4 py-2 rounded-xl font-semibold text-sm transition ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-bright to-purple text-white shadow-lg shadow-purple/30'
                    : 'border border-purple/20 bg-dark-light text-light/70 hover:bg-dark-light/80'
                }`}
              >
                <div className="flex items-center gap-2">
                  <HiFilter className="h-4 w-4" />
                  {category.label}
                </div>
              </motion.button>
            ))}
          </motion.div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Reward History Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl border border-purple/30 bg-gradient-to-br from-dark-light via-dark to-dark-light p-6 shadow-xl shadow-purple/20 backdrop-blur-sm"
            >
              <div className="flex items-center gap-2 mb-6">
                <HiTrendingUp className="h-6 w-6 text-bright" />
                <h2 className="text-xl sm:text-2xl font-bold text-white">Reward History</h2>
              </div>

              {historyLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-20 bg-purple/20 rounded-xl"></div>
                    </div>
                  ))}
                </div>
              ) : filteredHistory.length === 0 ? (
                <div className="text-center py-12">
                  <HiGift className="h-16 w-16 text-purple/30 mx-auto mb-4" />
                  <p className="text-light/60 font-semibold">No reward history found</p>
                  <p className="text-light/40 text-sm mt-2">
                    {selectedCategory !== 'all' ? 'Try selecting a different category' : 'Start earning rewards to see your history here'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                  {filteredHistory.map((item, index) => {
                    const isEarn = item.type === 'earn';
                    const points = Math.abs(item.pointsEarned || item.points || 0);
                    return (
                      <motion.div
                        key={item._id || item.id || index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ x: 4 }}
                        className="group relative overflow-hidden rounded-xl border border-purple/20 bg-gradient-to-r from-dark/80 via-dark/60 to-dark/80 p-5 hover:border-purple/40 hover:shadow-lg hover:shadow-purple/20 transition-all"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-purple/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="relative flex items-start gap-4">
                          <div className={`flex-shrink-0 p-3 rounded-xl ${
                            isEarn 
                              ? 'bg-bright/20 border border-bright/30' 
                              : 'bg-emerald-500/20 border border-emerald-500/30'
                          }`}>
                            {getCategoryIcon(item.category || item.source)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4 mb-2">
                              <div className="flex-1">
                                <h3 className="font-bold text-white mb-1 group-hover:text-bright transition-colors">
                                  {item.title || item.rewardTitle || 'Reward'}
                                </h3>
                                <p className="text-light/70 text-sm line-clamp-2">
                                  {item.description || item.rewardDescription || 'No description'}
                                </p>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className={`font-bold text-xl mb-1 ${
                                  isEarn ? 'text-bright' : 'text-emerald-300'
                                }`}>
                                  {isEarn ? '+' : '-'}{points.toLocaleString()}
                                </p>
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                                    (item.status || 'completed').toLowerCase() === 'completed'
                                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30'
                                      : 'bg-yellow-500/20 text-yellow-200 border border-yellow-500/30'
                                  }`}
                                >
                                  {item.status === 'completed' ? (
                                    <HiCheckCircle className="h-3 w-3" />
                                  ) : (
                                    <HiClock className="h-3 w-3" />
                                  )}
                                  {item.status || 'Completed'}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-xs mt-3 pt-3 border-t border-purple/10">
                              <span className="flex items-center gap-1.5 text-light/60">
                                <HiClock className="h-3.5 w-3.5" />
                                {formatDate(item.dateEarned || item.createdAt || item.date)}
                              </span>
                              <span className="flex items-center gap-1.5 text-light/60">
                                <HiBadgeCheck className="h-3.5 w-3.5" />
                                {item.source || item.category || 'Unknown'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>

            {/* Redeemable Rewards Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl border border-purple/30 bg-gradient-to-br from-dark-light via-dark to-dark-light p-6 shadow-xl shadow-purple/20 backdrop-blur-sm"
            >
              <div className="flex items-center gap-2 mb-6">
                <HiGift className="h-6 w-6 text-purple-light" />
                <h2 className="text-xl sm:text-2xl font-bold text-white">Redeem Rewards</h2>
              </div>

              {redeemLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-32 bg-purple/20 rounded-xl"></div>
                    </div>
                  ))}
                </div>
              ) : filteredRedeemable.length === 0 ? (
                <div className="text-center py-12">
                  <HiGift className="h-16 w-16 text-purple/30 mx-auto mb-4" />
                  <p className="text-light/60 font-semibold">No redeemable rewards available</p>
                  <p className="text-light/40 text-sm mt-2">
                    {selectedCategory !== 'all' ? 'Try selecting a different category' : 'Check back later for new rewards'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 max-h-[600px] overflow-y-auto pr-2">
                  {filteredRedeemable.map((reward, index) => {
                    const canRedeem = rewardPoints >= (reward.requiredPoints || reward.points || 0);
                    return (
                      <motion.div
                        key={reward._id || reward.id || index}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -4 }}
                        className={`group relative overflow-hidden rounded-xl border ${
                          canRedeem
                            ? 'border-purple/30 bg-gradient-to-br from-dark-light/80 via-dark/60 to-dark-light/80 hover:border-purple/50 hover:shadow-xl hover:shadow-purple/20'
                            : 'border-purple/10 bg-dark/40 opacity-75'
                        } p-5 transition-all`}
                      >
                        {canRedeem && (
                          <div className="absolute inset-0 bg-gradient-to-r from-purple/5 via-bright/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        )}
                        <div className="relative">
                          <div className="flex items-start gap-4 mb-4">
                            <div className={`flex-shrink-0 p-3 rounded-xl ${
                              canRedeem
                                ? 'bg-gradient-to-br from-purple/20 to-bright/20 border border-purple/30'
                                : 'bg-dark-light border border-purple/10'
                            }`}>
                              {getCategoryIcon(reward.category)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-4 mb-2">
                                <h3 className={`font-bold text-lg ${
                                  canRedeem ? 'text-white group-hover:text-bright transition-colors' : 'text-light/60'
                                }`}>
                                  {reward.title || reward.rewardTitle}
                                </h3>
                                <div className={`flex-shrink-0 px-3 py-1.5 rounded-lg ${
                                  canRedeem
                                    ? 'bg-gradient-to-r from-purple/20 to-bright/20 border border-purple/30'
                                    : 'bg-dark-light border border-purple/10'
                                }`}>
                                  <p className={`font-bold text-sm ${
                                    canRedeem ? 'text-purple-light' : 'text-light/40'
                                  }`}>
                                    {reward.requiredPoints || reward.points || 0}
                                  </p>
                                  <p className={`text-xs ${
                                    canRedeem ? 'text-purple-light/70' : 'text-light/30'
                                  }`}>
                                    points
                                  </p>
                                </div>
                              </div>
                              <p className={`text-sm mb-4 ${
                                canRedeem ? 'text-light/70' : 'text-light/50'
                              }`}>
                                {reward.description || reward.rewardDescription || 'No description available'}
                              </p>
                            </div>
                          </div>
                          <motion.button
                            onClick={() => handleRedeemClick(reward)}
                            disabled={!canRedeem}
                            whileHover={canRedeem ? { scale: 1.02, x: 2 } : {}}
                            whileTap={canRedeem ? { scale: 0.98 } : {}}
                            className={`w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold transition ${
                              canRedeem
                                ? 'bg-gradient-to-r from-bright via-purple to-purple-light text-white shadow-lg shadow-purple/30 hover:shadow-purple/40'
                                : 'bg-dark-light border border-purple/10 text-light/30 cursor-not-allowed'
                            }`}
                          >
                            {canRedeem ? (
                              <>
                                <span>Redeem Now</span>
                                <HiArrowRight className="h-4 w-4" />
                              </>
                            ) : (
                              <>
                                <HiXCircle className="h-4 w-4" />
                                <span>Insufficient Points</span>
                              </>
                            )}
                          </motion.button>
                          {canRedeem && (
                            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-light/50">
                              <HiStar className="h-3.5 w-3.5 text-yellow-400" />
                              <span>You have enough points to redeem this reward</span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </main>

      {/* Redeem Confirmation Modal */}
      <AnimatePresence>
        {showRedeemModal && selectedReward && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => !redeeming && setShowRedeemModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-purple/30 bg-gradient-to-br from-dark-light via-dark to-dark-light p-6 shadow-2xl shadow-purple/30"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Confirm Redemption</h3>
                <button
                  onClick={() => !redeeming && setShowRedeemModal(false)}
                  disabled={redeeming}
                  className="text-light/60 hover:text-white transition"
                >
                  <HiXCircle className="h-6 w-6" />
                </button>
              </div>

              <div className="mb-6">
                <div className="flex items-center gap-3 mb-4 p-4 rounded-xl bg-dark/60 border border-purple/20">
                  {getCategoryIcon(selectedReward.category)}
                  <div className="flex-1">
                    <h4 className="font-semibold text-white mb-1">{selectedReward.title}</h4>
                    <p className="text-light/70 text-sm">{selectedReward.description}</p>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-light/80">
                    <span>Required Points:</span>
                    <span className="font-semibold text-purple-light">
                      {selectedReward.requiredPoints || selectedReward.points || 0} pts
                    </span>
                  </div>
                  <div className="flex justify-between text-light/80">
                    <span>Your Points:</span>
                    <span className="font-semibold text-bright">{rewardPoints} pts</span>
                  </div>
                  <div className="flex justify-between text-light/80 pt-2 border-t border-purple/20">
                    <span>Remaining Points:</span>
                    <span className="font-semibold text-white">
                      {rewardPoints - (selectedReward.requiredPoints || selectedReward.points || 0)} pts
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <motion.button
                  onClick={() => setShowRedeemModal(false)}
                  disabled={redeeming}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 rounded-xl border border-purple/30 bg-dark-light px-4 py-2 font-semibold text-light transition hover:bg-dark-light/80 disabled:opacity-50"
                >
                  Cancel
                </motion.button>
                <motion.button
                  onClick={handleRedeemConfirm}
                  disabled={redeeming}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 rounded-xl bg-gradient-to-r from-bright to-purple px-4 py-2 font-semibold text-white shadow-lg shadow-purple/30 transition hover:shadow-purple/40 disabled:opacity-50"
                >
                  {redeeming ? 'Redeeming...' : 'Confirm Redemption'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default Rewards;

