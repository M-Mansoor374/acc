import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineLightningBolt,
  HiOutlineSparkles,
  HiOutlineRefresh,
  HiOutlineArrowRight,
  HiOutlineShieldCheck,
  HiOutlineChartPie,
  HiOutlineUserGroup,
} from 'react-icons/hi';
import { IoTrophyOutline, IoRibbonOutline } from 'react-icons/io5';
import UserHeader from '../../components/UserHeader';
import Footer from '../../components/Footer';
import { getSimulations } from '../../services/api';

// Default empty simulations - will be replaced by API data
const defaultSimulations = [];

const leaderboard = [
  { id: 'lb-01', name: 'NovaByte', xp: 4820, badge: 'Aurora Tier' },
  { id: 'lb-02', name: 'EchoBloom', xp: 4560, badge: 'Lumen Tier' },
  { id: 'lb-03', name: 'AtlasCraft', xp: 4370, badge: 'Nebula Tier' },
];

const badges = [
  {
    id: 'badge-beginner',
    name: 'Momentum Explorer',
    requirement: 'Complete 1 simulation',
    gradient: 'from-sky-400 via-indigo-400 to-purple-400',
  },
  {
    id: 'badge-pro',
    name: 'Decision Virtuoso',
    requirement: 'Score 400+ XP in total',
    gradient: 'from-emerald-400 via-teal-400 to-cyan-400',
  },
  {
    id: 'badge-master',
    name: 'Simulation Sage',
    requirement: 'Finish all hard simulations',
    gradient: 'from-amber-400 via-orange-400 to-rose-400',
  },
];

const baseCardClasses =
  'rounded-3xl border border-slate-100 bg-white/90 shadow-lg shadow-sky-100/60 backdrop-blur transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl hover:shadow-sky-200/40 focus-within:-translate-y-1 focus-within:shadow-2xl focus-within:shadow-sky-200/40';

const SimulationPageComponent = () => {
  const navigate = useNavigate();
  const { simulationId } = useParams();
  const [simulations, setSimulations] = useState(defaultSimulations);
  const [loading, setLoading] = useState(true);
  const [activeSimulationId, setActiveSimulationId] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [results, setResults] = useState([]);
  const [isComplete, setIsComplete] = useState(false);

  // Fetch simulations from API
  useEffect(() => {
    const fetchSimulations = async () => {
      try {
        setLoading(true);
        const response = await getSimulations();
        if (response?.success && response?.data) {
          setSimulations(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch simulations:', error);
        setSimulations([]);
      } finally {
        setLoading(false);
      }
    };
    fetchSimulations();
  }, []);

  // Sync URL params with state
  useEffect(() => {
    if (simulationId && simulations.length > 0) {
      // Find simulation by ID (can be string from API or number)
      const foundSim = simulations.find(sim => 
        sim.id === simulationId || sim.id?.toString() === simulationId || sim._id?.toString() === simulationId
      );
      if (foundSim) {
        setActiveSimulationId(foundSim.id || foundSim._id);
        // Reset simulation state when loading from URL
        setCurrentStep(0);
        setXpEarned(0);
        setResults([]);
        setIsComplete(false);
      } else {
        navigate('/simulation', { replace: true });
      }
    } else if (!simulationId) {
      setActiveSimulationId(null);
      setCurrentStep(0);
      setXpEarned(0);
      setResults([]);
      setIsComplete(false);
    }
  }, [simulationId, navigate, simulations]);

  const activeSimulation = useMemo(
    () => simulations.find((simulation) => 
      (simulation.id === activeSimulationId) || 
      (simulation.id?.toString() === activeSimulationId?.toString()) ||
      (simulation._id?.toString() === activeSimulationId?.toString())
    ) ?? null,
    [activeSimulationId, simulations],
  );

  const progressPercent = useMemo(() => {
    if (!activeSimulation) {
      return 0;
    }
    return Math.round((currentStep / activeSimulation.steps.length) * 100);
  }, [activeSimulation, currentStep]);

  const startSimulation = useCallback((simulationId) => {
    const simId = simulationId?.toString() || simulationId;
    navigate(`/simulation/${simId}`, { replace: true });
    setActiveSimulationId(simId);
    setCurrentStep(0);
    setXpEarned(0);
    setResults([]);
    setIsComplete(false);
  }, [navigate]);

  const handleChoice = useCallback(
    (choiceIndex) => {
      if (!activeSimulation || isComplete) {
        return;
      }
      const step = activeSimulation.steps[currentStep];
      const isCorrect = step.correct === choiceIndex;
      const xpDelta = step.delta?.[choiceIndex] ?? (isCorrect ? 60 : 25);
      const newXpTotal = xpEarned + xpDelta;
      const stepFeedback = step.feedback?.[choiceIndex] ?? (isCorrect ? 'Excellent decision!' : 'Let’s iterate on that move.');

      setResults((prev) => [
        ...prev,
        {
          stepIndex: currentStep,
          question: step.question,
          chosen: step.options[choiceIndex],
          isCorrect,
          feedback: stepFeedback,
          xpGained: xpDelta,
        },
      ]);

      const nextStepIndex = currentStep + 1;
      const complete = nextStepIndex >= activeSimulation.steps.length;
      setCurrentStep(nextStepIndex);
      setXpEarned(newXpTotal);
      setIsComplete(complete);
    },
    [activeSimulation, currentStep, isComplete, xpEarned],
  );

  const handleRetry = useCallback(() => {
    if (!activeSimulation) {
      return;
    }
    setCurrentStep(0);
    setXpEarned(0);
    setResults([]);
    setIsComplete(false);
  }, [activeSimulation]);

  const handleBackToSelection = useCallback(() => {
    navigate('/simulation', { replace: true });
    setActiveSimulationId(null);
    setCurrentStep(0);
    setXpEarned(0);
    setResults([]);
    setIsComplete(false);
  }, [navigate]);

  return (
    <div className="relative flex min-h-screen flex-col">
      <UserHeader />
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      <div className="relative flex flex-col gap-8 sm:gap-12 md:gap-16 overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-3 sm:px-4 md:px-6 lg:px-10 xl:px-16 py-8 sm:py-12 md:py-16 text-white">
        {/* Enchanting Animated Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none hidden md:block">
        {/* Large Animated Gradient Orbs */}
        <motion.div 
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.6, 0.3],
            x: [0, 80, 0],
            y: [0, 60, 0],
            rotate: [0, 180, 360],
          }}
          transition={{ 
            duration: 20, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="absolute top-0 left-0 w-[600px] h-[600px] bg-gradient-to-br from-violet-400/40 via-purple-400/35 to-fuchsia-400/40 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.25, 1],
            opacity: [0.25, 0.5, 0.25],
            x: [0, -100, 0],
            y: [0, 80, 0],
            rotate: [360, 180, 0],
          }}
          transition={{ 
            duration: 25, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: 1.5
          }}
          className="absolute bottom-0 right-0 w-[700px] h-[700px] bg-gradient-to-br from-indigo-400/35 via-blue-400/30 to-cyan-400/35 rounded-full blur-[140px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.45, 0.2],
            x: [0, 60, 0],
            y: [0, -70, 0],
            rotate: [0, -180, -360],
          }}
          transition={{ 
            duration: 18, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: 3
          }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-br from-rose-400/30 via-pink-400/25 to-amber-400/30 rounded-full blur-[130px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.15, 1],
            opacity: [0.2, 0.4, 0.2],
            x: [0, -50, 0],
            y: [0, 100, 0],
            rotate: [180, 360, 180],
          }}
          transition={{ 
            duration: 22, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: 0.5
          }}
          className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-gradient-to-br from-emerald-400/25 via-teal-400/20 to-cyan-400/25 rounded-full blur-[110px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.18, 1],
            opacity: [0.15, 0.35, 0.15],
            x: [0, 70, 0],
            y: [0, -50, 0],
            rotate: [-90, 90, -90],
          }}
          transition={{ 
            duration: 16, 
            repeat: Infinity, 
            ease: "easeInOut",
            delay: 2.5
          }}
          className="absolute bottom-1/4 left-1/4 w-[450px] h-[450px] bg-gradient-to-br from-amber-400/20 via-orange-400/15 to-yellow-400/20 rounded-full blur-[100px]" 
        />
        
        {/* Floating Sparkle Particles */}
        <div className="absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-white/80"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 6 + 3}px`,
                height: `${Math.random() * 6 + 3}px`,
              }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1.5, 0],
                y: [0, -40, 0],
                x: [0, (Math.random() - 0.5) * 30, 0],
              }}
              transition={{
                duration: Math.random() * 4 + 3,
                repeat: Infinity,
                delay: Math.random() * 3,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
        <div className="absolute inset-0 md:hidden pointer-events-none bg-gradient-to-b from-slate-950/95 via-slate-950/90 to-indigo-950/95" />
        
        {/* Animated Gradient Mesh Overlay */}
        <motion.div
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 50%, rgba(139, 92, 246, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 80% 80%, rgba(99, 102, 241, 0.3) 0%, transparent 50%),
              radial-gradient(circle at 40% 20%, rgba(168, 85, 247, 0.25) 0%, transparent 50%),
              radial-gradient(circle at 60% 60%, rgba(59, 130, 246, 0.25) 0%, transparent 50%)
            `,
            backgroundSize: '200% 200%',
          }}
        />
        
        {/* Shimmer Effect */}
        <motion.div
          animate={{
            x: ['-100%', '200%'],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear",
            repeatDelay: 2,
          }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
          style={{
            width: '50%',
            height: '100%',
          }}
        />
        </div>

        {/* Hero Section */}
        <section className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center gap-3 sm:gap-5 md:gap-6 text-center px-3">
          <motion.span
            className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/10 px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.3em] sm:tracking-[0.4em] text-white border border-white/20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            whileHover={{ scale: 1.05 }}
          >
            <HiOutlineSparkles className="h-3 w-3 sm:h-4 sm:w-4" />
            Simulation Arena
          </motion.span>
          <motion.h1
            className="text-[1.35rem] sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-white leading-snug px-1"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut', delay: 0.05 }}
          >
            Step into immersive scenarios and power up your skills
          </motion.h1>
          <motion.p
            className="max-w-3xl text-[0.9rem] sm:text-sm md:text-base lg:text-lg leading-relaxed text-slate-200 px-1"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
          >
            Choose a simulation, make pivotal decisions, and earn XP while practicing the soft skills that define high-impact
            collaborators.
          </motion.p>
        </section>

        <div className="relative z-10 grid gap-8 sm:gap-10 md:gap-12 xl:grid-cols-[2fr_1fr]">
          <div className="flex flex-col gap-8 sm:gap-10 md:gap-12">
            {/* Simulation Selection */}
            <section className="relative z-10 flex flex-col gap-6 md:gap-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6">
                <div className="flex flex-col gap-2 sm:gap-3">
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight">Available Simulations</h2>
                  <p className="text-sm sm:text-base md:text-lg leading-relaxed text-slate-300 max-w-2xl">
                    Select a simulation to practice decision-making skills and earn XP. Each scenario offers unique challenges and learning opportunities.
                  </p>
                </div>
                {activeSimulation && (
                  <motion.button
                    type="button"
                    onClick={handleBackToSelection}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-sm px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-white/20 hover:border-white/30 transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 self-start sm:self-auto min-h-[44px]"
                  >
                    <HiOutlineArrowRight className="w-4 h-4 rotate-180" />
                    <span>Back to List</span>
                  </motion.button>
                )}
              </div>
              {loading ? (
                <div className="relative z-10 flex items-center justify-center py-16">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full"
                  />
                </div>
              ) : simulations.length === 0 ? (
                <div className="relative z-10 flex flex-col items-center justify-center py-16 text-center">
                  <HiOutlineSparkles className="w-16 h-16 text-white/30 mb-4" />
                  <p className="text-white/70 text-lg font-semibold mb-2">No simulations available</p>
                  <p className="text-white/50 text-sm">Check back later for new simulations!</p>
                </div>
              ) : (
                <motion.div
                  layout
                  className="relative z-10 grid gap-6 md:gap-8 grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut', delay: 0.12 }}
                >
                  {simulations.map((simulation, index) => {
                  const difficultyConfig = {
                    Easy: { 
                      color: 'emerald', 
                      accent: 'from-emerald-500 to-teal-500',
                      accentLight: 'from-emerald-500/20 to-teal-500/20',
                      border: 'border-emerald-500/30',
                      bg: 'bg-emerald-500/10',
                      text: 'text-emerald-400',
                      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
                    },
                    Medium: { 
                      color: 'amber', 
                      accent: 'from-amber-500 to-orange-500',
                      accentLight: 'from-amber-500/20 to-orange-500/20',
                      border: 'border-amber-500/30',
                      bg: 'bg-amber-500/10',
                      text: 'text-amber-400',
                      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
                    },
                    Hard: { 
                      color: 'rose', 
                      accent: 'from-rose-500 to-pink-500',
                      accentLight: 'from-rose-500/20 to-pink-500/20',
                      border: 'border-rose-500/30',
                      bg: 'bg-rose-500/10',
                      text: 'text-rose-400',
                      badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
                    },
                  };
                  
                  const config = difficultyConfig[simulation.difficulty] || difficultyConfig.Medium;
                  const simId = simulation.id || simulation._id;
                  const isActive = activeSimulationId === simId || activeSimulationId?.toString() === simId?.toString();
                  
                  return (
                    <motion.article
                      key={simId}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: index * 0.08 }}
                      className={`group relative h-full flex flex-col overflow-hidden rounded-2xl border ${config.border} bg-gradient-to-br from-slate-900/95 via-slate-900/90 to-slate-800/95 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 ${isActive ? 'ring-2 ring-indigo-400/50 shadow-indigo-500/20' : ''}`}
                      whileHover={{ y: -8, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {/* Top accent bar */}
                      <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${config.accent}`} />
                      
                      {/* Subtle background glow */}
                      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-gradient-to-br ${config.accentLight}`} />
                      
                      {/* Card content */}
                      <div className="relative flex flex-col h-full p-6 md:p-7">
                        {/* Header Section */}
                        <div className="flex items-start justify-between mb-5">
                          <div className="flex items-center gap-3">
                            <motion.div 
                              className={`flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br ${config.accent} flex items-center justify-center shadow-lg`}
                              whileHover={{ scale: 1.1, rotate: 5 }}
                              transition={{ type: "spring", stiffness: 300 }}
                            >
                              <HiOutlineLightningBolt className="w-7 h-7 text-white" />
                            </motion.div>
                            <div className="flex flex-col">
                              <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold ${config.badge} border uppercase tracking-wider mb-1 w-fit`}>
                                {simulation.difficulty}
                              </span>
                              <span className="text-xs text-slate-400 font-medium">
                                #{index + 1}
                              </span>
                            </div>
                          </div>
                        </div>
                          
                        {/* Title */}
                        <h3 className="text-xl md:text-2xl font-bold text-white mb-3 leading-tight line-clamp-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-slate-200 transition-all duration-300">
                          {simulation.title}
                        </h3>
                        
                        {/* Description */}
                        <p className="text-sm md:text-base text-slate-300 leading-relaxed mb-6 flex-1 line-clamp-3">
                          {simulation.description}
                        </p>
                        
                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-3 mb-6">
                          {/* XP Reward */}
                          <div className="flex flex-col p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                            <div className="flex items-center gap-2 mb-1">
                              <HiOutlineSparkles className={`w-4 h-4 ${config.text}`} />
                              <span className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Reward</span>
                            </div>
                            <span className="text-lg md:text-xl font-bold text-white">
                              {simulation.xpReward}
                              <span className="text-xs text-slate-400 ml-1">XP</span>
                            </span>
                          </div>
                          
                          {/* Steps Count */}
                          <div className="flex flex-col p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                            <div className="flex items-center gap-2 mb-1">
                              <HiOutlineChartPie className={`w-4 h-4 ${config.text}`} />
                              <span className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Steps</span>
                            </div>
                            <span className="text-lg md:text-xl font-bold text-white">
                              {simulation.steps.length}
                              <span className="text-xs text-slate-400 ml-1">points</span>
                            </span>
                          </div>
                        </div>
                        
                        {/* Action button */}
                        <motion.button
                          type="button"
                          onClick={() => startSimulation(simId)}
                          className={`w-full py-3.5 px-5 rounded-xl bg-gradient-to-r ${config.accent} hover:opacity-90 text-white font-semibold text-sm uppercase tracking-wider shadow-lg shadow-black/20 hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 group/btn`}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <span>Start Simulation</span>
                          <HiOutlineArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform duration-300" />
                        </motion.button>
                      </div>
                    </motion.article>
                  );
                })}
                </motion.div>
              )}
            </section>

            {/* Active Simulation View */}
            <section className="relative z-10 flex flex-col gap-3 sm:gap-5 md:gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4">
                <div className="flex flex-col gap-1.5 sm:gap-2">
                  <h2 className="text-lg sm:text-2xl md:text-3xl font-semibold text-white">Simulation Console</h2>
                  <p className="text-[0.85rem] sm:text-sm md:text-base text-slate-300">
                    Track progress, respond to prompts, and watch your XP climb.
                  </p>
                </div>
              {activeSimulation && (
                <motion.span 
                  whileHover={{ scale: 1.05 }}
                  animate={{ 
                    scale: [1, 1.05, 1],
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                  className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-2.5 sm:px-4 py-1.5 sm:py-2 text-[0.68rem] sm:text-xs font-semibold uppercase tracking-[0.2em] sm:tracking-[0.24em] text-white shadow-md self-start sm:self-auto"
                >
                  <HiOutlineChartPie className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  Step {Math.min(currentStep + 1, activeSimulation.steps.length)} of {activeSimulation.steps.length}
                </motion.span>
              )}
            </div>
            <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-[1px] shadow-2xl shadow-slate-900/40">
              <div className="relative flex flex-col gap-5 sm:gap-7 md:gap-8 rounded-2xl sm:rounded-[26px] md:rounded-[28px] bg-slate-900/95 p-3 sm:p-6 md:p-8 lg:p-12">
                <div className="absolute -top-36 -right-24 h-72 w-72 rounded-full bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-500 opacity-30 blur-3xl" />
                <div className="absolute -bottom-40 -left-24 h-80 w-80 rounded-full bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 opacity-25 blur-[110px]" />

                <div className="relative flex flex-col gap-3 sm:gap-4 text-white">
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 sm:gap-3">
                    <h3 className="text-[1rem] sm:text-lg md:text-xl font-semibold">
                      {activeSimulation ? activeSimulation.title : 'Pick a simulation to begin'}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/20 bg-white/10 px-2.5 sm:px-4 py-1.5 sm:py-2 text-[0.68rem] sm:text-xs font-semibold uppercase tracking-[0.22em] sm:tracking-[0.3em] text-white self-start sm:self-auto">
                      <HiOutlineSparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      XP Total {xpEarned}
                    </span>
                  </div>

                  <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400"
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    />
                  </div>

                  {!activeSimulation && (
                    <p className="text-[0.85rem] sm:text-sm text-slate-300">
                      Select a simulation from the deck above to enter a guided scenario and earn experience.
                    </p>
                  )}

                  {activeSimulation && !isComplete && (
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentStep}
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -24 }}
                        transition={{ duration: 0.35, ease: 'easeOut' }}
                        className="flex flex-col gap-3 sm:gap-5 md:gap-6"
                      >
                        <div className="flex flex-col gap-2 sm:gap-3">
                          <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.3em] sm:tracking-[0.35em] text-slate-300">
                            Scenario Prompt
                          </p>
                          <h4 className="text-base sm:text-lg md:text-xl font-semibold leading-snug text-white">
                            {activeSimulation.steps[currentStep].question}
                          </h4>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:gap-3 sm:grid-cols-2">
                          {activeSimulation.steps[currentStep].options.map((option, index) => (
                            <motion.button
                              key={option}
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={() => handleChoice(index)}
                              className="flex items-center gap-2 sm:gap-3 rounded-xl sm:rounded-2xl border border-white/10 bg-white/10 p-2.5 sm:p-4 text-left text-[0.85rem] sm:text-sm font-semibold text-slate-100 transition hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 min-h-[44px]"
                            >
                              <span className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full border border-white/40 text-[10px] sm:text-xs uppercase tracking-[0.25em] sm:tracking-[0.3em] text-white/80 flex-shrink-0">
                                {String.fromCharCode(65 + index)}
                              </span>
                              <span className="break-words">{option}</span>
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  )}

                  {activeSimulation && isComplete && (
                    <AnimatePresence>
                      <motion.div
                        key="simulation-complete"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        className="flex flex-col gap-4 sm:gap-5 md:gap-6 rounded-2xl sm:rounded-3xl border border-white/10 bg-white/10 p-3 sm:p-5 md:p-6 shadow-lg shadow-slate-900/40"
                      >
                        <div className="flex flex-col items-center gap-2 text-center">
                          <span className="inline-flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-400/40">
                            <IoRibbonOutline className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                          </span>
                          <h4 className="text-base sm:text-xl md:text-2xl font-semibold text-white">Simulation Complete</h4>
                          <p className="text-[0.85rem] sm:text-sm md:text-base text-slate-200">
                            You collected <span className="font-semibold text-white">{xpEarned} XP</span> out of{' '}
                            {activeSimulation.xpReward} possible rewards.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          {results.map((result) => (
                            <div
                              key={result.stepIndex}
                              className="flex flex-col gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl border border-white/10 bg-white/10 p-3 sm:p-4 text-slate-200"
                            >
                              <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.25em] sm:tracking-[0.3em] text-slate-300">
                                Step {result.stepIndex + 1}
                              </span>
                              <p className="text-xs sm:text-sm font-semibold text-white">{result.question}</p>
                              <p className="text-xs sm:text-sm text-slate-100">
                                You chose: <span className="font-semibold text-white">{result.chosen}</span>
                              </p>
                              <p className="text-[10px] sm:text-xs text-slate-300">{result.feedback}</p>
                              <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.25em] sm:tracking-[0.3em] text-emerald-300">
                                +{result.xpGained} XP
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2 sm:gap-3 w-full">
                          <button
                            type="button"
                            onClick={handleRetry}
                            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-white/30 bg-white/10 px-4 sm:px-5 py-2 text-[0.7rem] sm:text-xs font-semibold uppercase tracking-[0.25em] sm:tracking-[0.3em] text-white transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 min-h-[44px] w-full sm:w-auto"
                          >
                            <HiOutlineRefresh className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            Retry simulation
                          </button>
                          <button
                            type="button"
                            onClick={handleBackToSelection}
                            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 px-4 sm:px-5 py-2 text-[0.7rem] sm:text-xs font-semibold uppercase tracking-[0.25em] sm:tracking-[0.3em] text-white shadow-md shadow-indigo-400/40 transition hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white min-h-[44px] w-full sm:w-auto"
                          >
                            Try another
                          </button>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Gamification Sidebar */}
        <aside className="relative z-10 flex flex-col gap-6 w-full">
          {/* Leaderboard Section */}
          <section className="relative overflow-hidden rounded-2xl border border-slate-700/50 bg-gradient-to-br from-slate-900/95 via-slate-900/98 to-slate-800/95 backdrop-blur-sm shadow-xl">
            {/* Top accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />
            
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg">
                  <IoTrophyOutline className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Leaderboard</h3>
                  <p className="text-xs text-slate-400">Top performers this week</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-xs font-semibold text-emerald-300 uppercase tracking-wider">
                Weekly
              </span>
            </div>
            
            {/* Leaderboard entries */}
            <div className="px-6 pb-6 flex flex-col gap-3">
              {leaderboard.map((entry, index) => {
                const rankConfig = [
                  { gradient: 'from-amber-500 to-yellow-500', icon: '🥇', bgColor: 'bg-amber-500/10', borderColor: 'border-amber-500/30' },
                  { gradient: 'from-slate-400 to-gray-500', icon: '🥈', bgColor: 'bg-slate-500/10', borderColor: 'border-slate-500/30' },
                  { gradient: 'from-orange-500 to-amber-600', icon: '🥉', bgColor: 'bg-orange-500/10', borderColor: 'border-orange-500/30' },
                ];
                const config = rankConfig[index] || rankConfig[2];
                
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, x: 4 }}
                    className={`relative flex items-center justify-between p-4 rounded-xl ${config.bgColor} border ${config.borderColor} hover:shadow-lg transition-all duration-300 cursor-pointer group`}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <motion.div 
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className={`flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br ${config.gradient} flex items-center justify-center text-white font-bold shadow-lg text-sm`}
                      >
                        {config.icon}
                      </motion.div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white truncate">{entry.name}</p>
                        <p className="text-xs text-slate-400 truncate">{entry.badge}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{entry.xp.toLocaleString()}</span>
                      <span className="text-xs text-slate-400">XP</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* Badge Preview Section */}
          <section className="relative overflow-hidden rounded-2xl border border-slate-700/50 bg-gradient-to-br from-slate-900/95 via-slate-900/98 to-slate-800/95 backdrop-blur-sm shadow-xl">
            {/* Top accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-fuchsia-500 via-pink-500 to-rose-500" />
            
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-fuchsia-500 to-pink-500 flex items-center justify-center shadow-lg">
                  <IoRibbonOutline className="w-5 h-5 text-white" />
            </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Achievements</h3>
                  <p className="text-xs text-slate-400">Unlock badges by completing goals</p>
                </div>
              </div>
            </div>
            
            {/* Badge cards */}
            <div className="px-6 pb-6 flex flex-col gap-3">
              {badges.map((badge, index) => (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, x: 4 }}
                  className="relative group cursor-pointer"
                >
                  <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:border-slate-600/70 hover:bg-slate-800/60 transition-all duration-300">
                    <motion.div 
                    whileHover={{ scale: 1.1, rotate: 5 }}
                      className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${badge.gradient} flex items-center justify-center shadow-lg`}
                    >
                      <IoRibbonOutline className="w-6 h-6 text-white" />
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white mb-1 truncate">{badge.name}</p>
                      <p className="text-xs text-slate-400 truncate">{badge.requirement}</p>
                  </div>
                    <div className="flex-shrink-0 px-2.5 py-1 rounded-full bg-slate-700/50 border border-slate-600/50">
                      <span className="text-xs font-semibold text-slate-300">Locked</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Session Snapshot Section */}
          <section className="relative overflow-hidden rounded-2xl border border-slate-700/50 bg-gradient-to-br from-slate-900/95 via-slate-900/98 to-slate-800/95 backdrop-blur-sm shadow-xl">
            {/* Top accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500" />
            
            {/* Header */}
            <div className="p-6 pb-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg">
                    <HiOutlineSparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Your Progress</h3>
                    <p className="text-xs text-slate-400">Track your session performance</p>
                  </div>
                </div>
              </div>
              
              {/* XP Display */}
              <div className="mb-4 p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Total XP Earned</span>
              <motion.span 
                animate={{ 
                  scale: [1, 1.05, 1],
                }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity, 
                  ease: "easeInOut" 
                }}
                    className="text-2xl font-bold text-white"
              >
                    {xpEarned}
              </motion.span>
            </div>
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-700/50">
              <motion.div
                className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-400 shadow-lg"
                    initial={{ width: '0%' }}
                    animate={{ width: `${Math.min(100, Math.max(0, (xpEarned / 400) * 100))}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
                <div className="flex justify-between mt-2">
                  <span className="text-xs text-slate-400">0 XP</span>
                  <span className="text-xs text-amber-400 font-semibold">400 XP Goal</span>
                </div>
              </div>
              
              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/50">
                  <div className="flex items-center gap-2 mb-1">
                    <HiOutlineShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs text-slate-400">Simulations</span>
                  </div>
                  <p className="text-lg font-bold text-white">{results.length}</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/50">
                  <div className="flex items-center gap-2 mb-1">
                    <HiOutlineChartPie className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs text-slate-400">Decisions</span>
                  </div>
                  <p className="text-lg font-bold text-white">{results.length}</p>
                </div>
              </div>
              
              {/* Bonus Info */}
              <div className="flex flex-col gap-2">
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30"
                >
                  <HiOutlineShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span className="text-xs text-emerald-300 font-medium">Daily Consistency Streak Active</span>
                </motion.div>
                {xpEarned >= 400 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02 }}
                    className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30"
                  >
                    <HiOutlineSparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span className="text-xs text-amber-300 font-medium">🎉 Bonus XP Milestone Unlocked!</span>
                  </motion.div>
                )}
              </div>
            </div>
          </section>
        </aside>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export const Simulation = memo(SimulationPageComponent);








