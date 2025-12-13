import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  HiAcademicCap,
  HiLightBulb,
  HiGift,
  HiArrowRight,
  HiStar,
  HiFire,
  HiBadgeCheck,
  HiChartBar,
  HiBookOpen,
  HiUsers,
  HiChatAlt2,
  HiMail,
  HiPhone,
  HiSparkles,
  HiShieldCheck,
} from 'react-icons/hi';
import GuestHeader from '../components/GuestHeader';
import Footer from '../components/Footer';

const headingFont = "font-['Montserrat',sans-serif]";
const bodyFont = "font-['Open_Sans',sans-serif]";

const Homepage = memo(() => {
  useEffect(() => {
    const existing = document.querySelector("link[data-acceptopia-fonts='true']");
    if (existing) {
      return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Open+Sans:wght@400;500;600&display=swap';
    link.setAttribute('data-acceptopia-fonts', 'true');
    document.head.appendChild(link);
  }, []);

  const compactNumberFormatter = useMemo(
    () =>
      new Intl.NumberFormat('en-US', {
        notation: 'compact',
        maximumFractionDigits: 1,
      }),
    [],
  );

  const stats = useMemo(
    () => [
      {
        id: 'learners',
        icon: <HiUsers className="h-6 w-6" />,
        target: 10000,
        label: 'Active Learners',
        formatter: (value) => `${compactNumberFormatter.format(value)}+`,
      },
      {
        id: 'quizzes',
        icon: <HiBadgeCheck className="h-6 w-6" />,
        target: 50000,
        label: 'Quizzes Completed',
        formatter: (value) => `${compactNumberFormatter.format(value)}+`,
      },
      {
        id: 'xp',
        icon: <HiStar className="h-6 w-6" />,
        target: 1_000_000,
        label: 'XP Earned',
        formatter: (value) => `${compactNumberFormatter.format(value)}+`,
      },
      {
        id: 'colleges',
        icon: <HiAcademicCap className="h-6 w-6" />,
        target: 500,
        label: 'Colleges Listed',
        formatter: (value) => `${compactNumberFormatter.format(value)}+`,
      },
    ],
    [compactNumberFormatter],
  );

const features = [
    {
      icon: <HiLightBulb className="w-10 h-10" />,
      title: 'Interactive Quizzes',
      description: 'Test your knowledge with engaging quizzes and earn XP points as you progress. Track your improvement over time.',
      color: 'from-yellow-400 to-orange-500',
      caseStudyPath: '/case-study/interactive-quizzes',
    },
    {
      icon: <HiAcademicCap className="w-10 h-10" />,
      title: 'College Discovery',
      description: 'Explore your dream universities with detailed information, admission requirements, and success stories.',
      color: 'from-blue-600 to-indigo-600',
      caseStudyPath: '/case-study/college-discovery',
    },
    {
      icon: <HiGift className="w-10 h-10" />,
      title: 'Rewards System',
      description: 'Unlock achievements, earn medals, and climb leaderboards. Make learning fun and rewarding.',
      color: 'from-purple-500 to-pink-500',
      caseStudyPath: '/case-study/rewards-system',
    },
    {
      icon: <HiChartBar className="w-10 h-10" />,
      title: 'Progress Tracking',
      description: 'Monitor your learning journey with detailed analytics and personalized insights.',
      color: 'from-green-500 to-emerald-600',
      caseStudyPath: '/case-study/progress-tracking',
    },
    {
      icon: <HiBookOpen className="w-10 h-10" />,
      title: 'Rich Resources',
      description: 'Access comprehensive study materials, guides, and tips from experts and successful students.',
      color: 'from-indigo-500 to-blue-600',
      caseStudyPath: '/case-study/rich-resources',
    },
    {
      icon: <HiFire className="w-10 h-10" />,
      title: 'Daily Streaks',
      description: 'Build consistent learning habits with daily streaks and unlock special rewards.',
      color: 'from-red-500 to-orange-500',
      caseStudyPath: '/case-study/daily-streaks',
    },
  ];

const StatCard = memo(({ icon, label, target, formatter, index }) => {
  const cardRef = useRef(null);
  const isInView = useInView(cardRef, { once: true, amount: 0.65 });
  const motionValue = useMotionValue(0);
  const [displayValue, setDisplayValue] = useState(formatter(0));

  useEffect(() => {
    const unsubscribe = motionValue.on('change', (latest) => {
      setDisplayValue(formatter(Math.round(latest)));
    });
    return () => {
      unsubscribe();
    };
  }, [formatter, motionValue]);

  useEffect(() => {
    if (isInView) {
      const animation = animate(motionValue, target, {
        duration: 2.4,
        ease: [0.23, 1, 0.32, 1],
      });
      return () => {
        animation.stop();
      };
    }
    return undefined;
  }, [isInView, motionValue, target]);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.08 }}
      whileHover={{ scale: 1.05, y: -5 }}
      className="flex flex-col items-center rounded-2xl border border-slate-100 bg-white px-6 py-7 text-center shadow-lg shadow-sky-100/60"
    >
      <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-sky-500/10 text-sky-600">
        {icon}
      </span>
      <span className="text-2xl font-bold text-slate-900 sm:text-3xl">{displayValue}</span>
      <span className="mt-2 text-xs font-medium uppercase tracking-[0.28em] text-slate-500">{label}</span>
    </motion.div>
  );
});

StatCard.displayName = 'StatCard';

const aboutHighlights = [
  {
    id: 'roadmaps',
    title: 'Personalized Roadmaps',
    description: 'Adaptive milestones and nudges that reshape with every breakthrough you make.',
    badge: 'Adaptive Guidance',
    icon: HiChartBar,
    gradient: 'from-blue-500 via-cyan-500 to-teal-500',
    bgGradient: 'from-blue-50 via-cyan-50 to-teal-50',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-700',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  {
    id: 'community',
    title: 'Collaborative Community',
    description: 'Join squads, celebrate wins, and collect insights from globally diverse applicants.',
    badge: 'Peer Momentum',
    icon: HiUsers,
    gradient: 'from-purple-500 via-pink-500 to-rose-500',
    bgGradient: 'from-purple-50 via-pink-50 to-rose-50',
    borderColor: 'border-purple-200',
    textColor: 'text-purple-700',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  {
    id: 'playbooks',
    title: 'Expert Playbooks',
    description: 'Unlock frameworks, masterclasses, and annotated essays curated by admissions mentors.',
    badge: 'Mentor Crafted',
    icon: HiBookOpen,
    gradient: 'from-indigo-500 via-blue-500 to-cyan-500',
    bgGradient: 'from-indigo-50 via-blue-50 to-cyan-50',
    borderColor: 'border-indigo-200',
    textColor: 'text-indigo-700',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  {
    id: 'transparency',
    title: 'Progress Transparency',
    description: 'Interactive dashboards reveal streaks, readiness scores, and action priorities at a glance.',
    badge: 'Data Visibility',
    icon: HiBadgeCheck,
    gradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    bgGradient: 'from-emerald-50 via-teal-50 to-cyan-50',
    borderColor: 'border-emerald-200',
    textColor: 'text-emerald-700',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
];

const supportHighlights = [
  {
    id: 'coaching',
    title: '1:1 Coaching Calls',
    description: 'Meet with an admissions coach for strategic planning, essay feedback, and accountability check-ins.',
    icon: HiPhone,
    accent: 'from-emerald-400/30 via-emerald-500/20 to-sky-400/30',
    cta: 'Book a Session',
    href: 'mailto:coaches@acceptopia.com?subject=1:1 Coaching Session Request&body=Hi, I would like to book a 1:1 coaching session. Please let me know available times.%0D%0A%0D%0AThank you!',
  },
  {
    id: 'desk',
    title: 'Priority Support Desk',
    description: 'Get answers in under 24 hours from our support specialists—no bots, just real humans.',
    icon: HiMail,
    accent: 'from-sky-400/30 via-indigo-500/25 to-purple-500/25',
    cta: 'Email Support',
    href: 'mailto:support@acceptopia.com?subject=Support Request&body=Hi Acceptopia Support Team,%0D%0A%0D%0AI need help with:%0D%0A%0D%0A[Please describe your issue here]%0D%0A%0D%0AThank you!',
  },
  {
    id: 'community',
    title: 'Community Fireside',
    description: 'Join live Discord salons, workshops, and roundtables hosted by mentors and alumni.',
    icon: HiChatAlt2,
    accent: 'from-purple-400/30 via-fuchsia-500/25 to-rose-400/30',
    cta: 'Join Discord',
    href: 'https://discord.gg/acceptopia',
  },
];

  const howItWorks = [
    {
      step: '01',
      title: 'Sign Up & Create Profile',
      description: 'Join thousands of learners on their journey to college acceptance.',
      colors: {
        gradient: 'from-blue-600 via-indigo-600 to-purple-600',
        gradientText: 'from-blue-700 via-indigo-700 to-purple-700',
        glow: 'from-blue-500 via-indigo-500 to-purple-500',
        border: 'rgba(59, 130, 246, 0.5)',
        shadow: 'rgba(59, 130, 246, 0.4)',
        shimmer: 'rgba(59, 130, 246, 0.2)',
        decorative: 'from-blue-500 to-indigo-500',
        arrow: 'text-blue-500',
        bgGradient: 'from-blue-50 to-indigo-50',
        numberGradient: ['#1d4ed8', '#4338ca', '#7c3aed', '#4338ca', '#1d4ed8'],
      },
    },
    {
      step: '02',
      title: 'Take Quizzes & Earn XP',
      description: 'Test your knowledge, earn points, and track your progress.',
      colors: {
        gradient: 'from-orange-600 via-amber-600 to-yellow-600',
        gradientText: 'from-orange-700 via-amber-700 to-yellow-700',
        glow: 'from-orange-500 via-amber-500 to-yellow-500',
        border: 'rgba(249, 115, 22, 0.5)',
        shadow: 'rgba(249, 115, 22, 0.4)',
        shimmer: 'rgba(249, 115, 22, 0.2)',
        decorative: 'from-orange-500 to-amber-500',
        arrow: 'text-orange-500',
        bgGradient: 'from-orange-50 to-amber-50',
        numberGradient: ['#ea580c', '#d97706', '#ca8a04', '#d97706', '#ea580c'],
      },
    },
    {
      step: '03',
      title: 'Explore Colleges',
      description: 'Discover universities that match your interests and goals.',
      colors: {
        gradient: 'from-emerald-600 via-teal-600 to-green-600',
        gradientText: 'from-emerald-700 via-teal-700 to-green-700',
        glow: 'from-emerald-500 via-teal-500 to-green-500',
        border: 'rgba(16, 185, 129, 0.5)',
        shadow: 'rgba(16, 185, 129, 0.4)',
        shimmer: 'rgba(16, 185, 129, 0.2)',
        decorative: 'from-emerald-500 to-teal-500',
        arrow: 'text-emerald-500',
        bgGradient: 'from-emerald-50 to-teal-50',
        numberGradient: ['#059669', '#0d9488', '#16a34a', '#0d9488', '#059669'],
      },
    },
    {
      step: '04',
      title: 'Unlock Achievements',
      description: 'Earn medals, climb leaderboards, and celebrate your success.',
      colors: {
        gradient: 'from-pink-600 via-rose-600 to-purple-600',
        gradientText: 'from-pink-700 via-rose-700 to-purple-700',
        glow: 'from-pink-500 via-rose-500 to-purple-500',
        border: 'rgba(236, 72, 153, 0.5)',
        shadow: 'rgba(236, 72, 153, 0.4)',
        shimmer: 'rgba(236, 72, 153, 0.2)',
        decorative: 'from-pink-500 to-rose-500',
        arrow: 'text-pink-500',
        bgGradient: 'from-pink-50 to-rose-50',
        numberGradient: ['#db2777', '#e11d48', '#9333ea', '#e11d48', '#db2777'],
      },
    },
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'High School Senior',
      content: 'Acceptopia helped me discover my dream college and stay motivated throughout my application process!',
      rating: 5,
    },
    {
      name: 'Michael Chen',
      role: 'College Student',
      content: 'The gamified learning experience made studying fun. I earned over 5000 XP in just one month!',
      rating: 5,
    },
    {
      name: 'Emily Rodriguez',
      role: 'Graduate',
      content: 'Thanks to Acceptopia, I found the perfect college and got accepted to my top choice university.',
      rating: 5,
    },
  ];

  const communityHighlight = supportHighlights[2];

  return (
    <div className={`min-h-screen bg-gray-50 ${bodyFont}`}>
      <GuestHeader />
      
      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 text-white">
        {/* Decorative Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -right-20 sm:-top-40 sm:-right-40 w-40 h-40 sm:w-80 sm:h-80 bg-yellow-400/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 sm:-bottom-40 sm:-left-40 w-40 h-40 sm:w-80 sm:h-80 bg-purple-400/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 sm:w-96 sm:h-96 bg-blue-400/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
          <div className="max-w-7xl mx-auto py-12 sm:py-16 md:py-20 lg:py-32">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-white/10 backdrop-blur-sm rounded-full mb-4 sm:mb-6"
              >
                <HiStar className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" />
                <span className="text-xs sm:text-sm font-medium">Trusted by 10,000+ Students</span>
              </motion.div>
              
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 sm:mb-6 leading-tight px-2 ${headingFont}`}
              >
                Your Journey to{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
                  College Acceptance
                </span>
                <br />
                Starts Here
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-base sm:text-lg md:text-xl lg:text-2xl text-white/90 mb-6 sm:mb-8 md:mb-10 max-w-3xl mx-auto leading-relaxed px-4"
              >
                Learn, earn XP, discover colleges, and unlock achievements. Make your college application journey fun and rewarding.
              </motion.p>
              
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-4"
              >
                <Link to="/dashboard" className="w-full sm:w-auto">
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)' }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-white text-blue-600 font-semibold rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-white/50 text-base sm:text-lg flex items-center justify-center gap-2"
                  >
                    Get Started Free
                    <HiArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </motion.button>
                </Link>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => window.scrollTo({ top: document.getElementById('features')?.offsetTop - 80, behavior: 'smooth' })}
                  className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-xl border-2 border-white/30 hover:bg-white/20 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-white/30 text-base sm:text-lg"
                >
                  Explore Features
                </motion.button>
              </motion.div>
            </motion.div>
          </div>
        </div>
        
        {/* Wave Separator */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-16 sm:h-20 md:h-24">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#f9fafb"/>
          </svg>
        </div>
      </section>

      <main className="relative">
        {/* Stats Section */}
        <section className="py-12 sm:py-16 md:py-20 -mt-8 sm:-mt-10 md:-mt-12 relative z-10">
          <div className="container mx-auto px-6 sm:px-8 lg:px-12">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 md:gap-8"
              >
                {stats.map((stat, index) => (
                  <StatCard
                    key={stat.id}
                    icon={stat.icon}
                    label={stat.label}
                    target={stat.target}
                    formatter={stat.formatter}
                    index={index}
                  />
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="relative overflow-hidden py-16 sm:py-20 md:py-24">
          {/* Enchanting Animated Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-violet-50 via-indigo-50 via-purple-50 to-pink-50" />
          <div className="absolute inset-0">
            <motion.div 
              animate={{ 
                x: [0, 100, 0],
                y: [0, 50, 0],
                scale: [1, 1.2, 1],
              }}
              transition={{ 
                duration: 20, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className="absolute -top-32 right-12 h-64 w-64 rounded-full bg-gradient-to-br from-amber-300/40 via-orange-300/30 to-pink-300/40 blur-[120px]" 
            />
            <motion.div 
              animate={{ 
                x: [0, -80, 0],
                y: [0, 100, 0],
                scale: [1, 1.3, 1],
              }}
              transition={{ 
                duration: 25, 
                repeat: Infinity, 
                ease: "easeInOut",
                delay: 0.5
              }}
              className="absolute top-1/3 -left-12 h-72 w-72 rounded-full bg-gradient-to-br from-blue-300/40 via-cyan-300/35 to-indigo-300/40 blur-[110px]" 
            />
            <motion.div 
              animate={{ 
                x: [0, 60, 0],
                y: [0, -80, 0],
                scale: [1, 1.1, 1],
              }}
              transition={{ 
                duration: 18, 
                repeat: Infinity, 
                ease: "easeInOut",
                delay: 1
              }}
              className="absolute bottom-0 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-gradient-to-br from-purple-300/40 via-fuchsia-300/35 to-rose-300/40 blur-[130px]" 
            />
            <motion.div 
              animate={{ 
                x: [0, -50, 0],
                y: [0, 70, 0],
                scale: [1, 1.15, 1],
              }}
              transition={{ 
                duration: 22, 
                repeat: Infinity, 
                ease: "easeInOut",
                delay: 1.5
              }}
              className="absolute top-1/2 right-1/4 h-60 w-60 rounded-full bg-gradient-to-br from-emerald-300/30 via-teal-300/25 to-cyan-300/30 blur-[100px]" 
            />
          </div>

          {/* Sparkle Effects */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full bg-white/60"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  width: `${Math.random() * 4 + 2}px`,
                  height: `${Math.random() * 4 + 2}px`,
                }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                }}
                transition={{
                  duration: Math.random() * 3 + 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </div>

          <div className="container relative mx-auto px-6 sm:px-8 lg:px-12 z-10">
            <div className="mx-auto max-w-7xl">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.65 }}
                className="mx-auto mb-12 sm:mb-14 max-w-3xl text-center"
              >
                <motion.span 
                  whileHover={{ scale: 1.05 }}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-100 via-purple-100 to-fuchsia-100 px-5 py-2 text-xs font-semibold uppercase tracking-[0.32em] text-purple-700 shadow-lg shadow-purple-200/50 backdrop-blur-sm border border-purple-200/50"
                >
                  <HiSparkles className="w-4 h-4 text-amber-500" />
                  Acceptopia Features
                </motion.span>
                <motion.h2 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  className={`mt-5 text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent leading-tight ${headingFont}`}
                >
                  Enchant your college journey with gamified growth
                </motion.h2>
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="mt-3 text-base sm:text-lg text-slate-700 font-medium"
                >
                  Earn XP, unlock rewards, and stay in motion with immersive learning loops designed for future scholars.
                </motion.p>
              </motion.div>

              <div className="relative flex flex-col gap-10">
                <motion.div 
                  animate={{ 
                    opacity: [0.3, 0.6, 0.3],
                    scale: [1, 1.1, 1],
                  }}
                  transition={{ 
                    duration: 8, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                  className="absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-violet-200/60 via-purple-200/50 to-fuchsia-200/60 blur-3xl" 
                  aria-hidden="true" 
                />
                <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 sm:gap-8">
                  {features.map((feature, index) => (
                    <Link key={feature.title} to={feature.caseStudyPath} className="block h-full">
                    <motion.article
                      initial={{ opacity: 0, y: 30, scale: 0.95 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.55, delay: index * 0.08 }}
                      whileHover={{ y: -12, scale: 1.02 }}
                        className="group relative flex h-full flex-col gap-4 rounded-3xl border-2 border-white/80 bg-gradient-to-br from-white/90 via-white/80 to-white/90 p-6 sm:p-8 shadow-2xl shadow-purple-200/30 backdrop-blur-xl overflow-hidden cursor-pointer"
                    >
                      {/* Animated Gradient Border on Hover */}
                      <motion.div
                        className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                        style={{
                          background: `linear-gradient(135deg, 
                            rgba(139, 92, 246, 0.3), 
                            rgba(168, 85, 247, 0.3), 
                            rgba(217, 70, 239, 0.3),
                            rgba(236, 72, 153, 0.3)
                          )`,
                          padding: '2px',
                        }}
                      >
                        <div className="absolute inset-[2px] rounded-3xl bg-white/95" />
                      </motion.div>

                      {/* Glowing Background Effect */}
                      <motion.div
                        className="absolute -inset-1 rounded-3xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500"
                        style={{
                          background: `linear-gradient(135deg, 
                            rgba(139, 92, 246, 0.4), 
                            rgba(168, 85, 247, 0.4), 
                            rgba(217, 70, 239, 0.4)
                          )`,
                        }}
                      />

                      {/* Sparkle Particles */}
                      <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
                        {[...Array(6)].map((_, i) => (
                          <motion.div
                            key={i}
                            className="absolute rounded-full bg-white/80"
                            style={{
                              left: `${Math.random() * 100}%`,
                              top: `${Math.random() * 100}%`,
                              width: '3px',
                              height: '3px',
                            }}
                            animate={{
                              opacity: [0, 1, 0],
                              scale: [0, 1.5, 0],
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              delay: i * 0.3,
                            }}
                          />
                        ))}
                      </div>

                      <div className="relative z-10">
                        <motion.div 
                          whileHover={{ 
                            scale: 1.15, 
                            rotate: [0, -5, 5, -5, 0],
                          }}
                          transition={{ 
                            type: "spring", 
                            stiffness: 300,
                            damping: 10
                          }}
                          className={`inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.color} text-white shadow-2xl shadow-purple-400/50 transition-all duration-500 group-hover:shadow-purple-500/70`}
                        >
                          <motion.div
                            animate={{ 
                              scale: [1, 1.1, 1],
                              rotate: [0, 5, -5, 0],
                            }}
                            transition={{ 
                              duration: 3, 
                              repeat: Infinity, 
                              ease: "easeInOut" 
                            }}
                          >
                            {feature.icon}
                          </motion.div>
                        </motion.div>
                        <h3 className={`mt-4 text-xl font-semibold bg-gradient-to-r from-slate-900 via-purple-900 to-slate-900 bg-clip-text text-transparent ${headingFont}`}>
                          {feature.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-700 leading-relaxed font-medium">
                          {feature.description}
                        </p>
                        <motion.div 
                          whileHover={{ x: 5 }}
                          className="mt-auto flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-purple-600 transition-colors duration-300 group-hover:text-purple-700"
                        >
                        Learn More
                          <motion.div
                            animate={{ x: [0, 4, 0] }}
                            transition={{ 
                              duration: 1.5, 
                              repeat: Infinity, 
                              ease: "easeInOut" 
                            }}
                          >
                            <HiArrowRight className="h-4 w-4" />
                          </motion.div>
                        </motion.div>
                      </div>

                      {/* Shimmer Effect */}
                      <motion.div
                        className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
                        style={{
                          background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent)',
                        }}
                      />
                    </motion.article>
                    </Link>
                  ))}
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 24, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  whileHover={{ scale: 1.01 }}
                  className="relative overflow-hidden rounded-3xl"
                >
                  {/* Animated Gradient Border */}
                  <motion.div
                    animate={{
                      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                    }}
                    transition={{
                      duration: 5,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="absolute inset-0 rounded-3xl p-[2px]"
                    style={{
                      background: 'linear-gradient(135deg, #8b5cf6, #a855f7, #d946ef, #ec4899, #f59e0b, #8b5cf6)',
                      backgroundSize: '300% 300%',
                    }}
                >
                    <div className="relative flex flex-col items-center gap-4 rounded-[28px] bg-gradient-to-br from-white via-purple-50/30 to-pink-50/30 px-6 py-10 text-center sm:px-10 sm:py-12 backdrop-blur-sm border border-white/50">
                      {/* Floating Sparkles */}
                      <div className="absolute inset-0 overflow-hidden rounded-[28px] pointer-events-none">
                        {[...Array(8)].map((_, i) => (
                          <motion.div
                            key={i}
                            className="absolute rounded-full bg-gradient-to-br from-amber-300 to-pink-300"
                            style={{
                              left: `${Math.random() * 100}%`,
                              top: `${Math.random() * 100}%`,
                              width: `${Math.random() * 6 + 3}px`,
                              height: `${Math.random() * 6 + 3}px`,
                            }}
                            animate={{
                              opacity: [0, 1, 0],
                              scale: [0, 1, 0],
                              y: [0, -20, 0],
                            }}
                            transition={{
                              duration: Math.random() * 3 + 2,
                              repeat: Infinity,
                              delay: Math.random() * 2,
                            }}
                          />
                        ))}
                      </div>

                      <motion.span 
                        whileHover={{ scale: 1.05 }}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-100 via-purple-100 to-fuchsia-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.32em] text-purple-700 shadow-md border border-purple-200/50 relative z-10"
                      >
                        <HiSparkles className="w-3 h-3 text-amber-500" />
                      Feature Spotlight
                      </motion.span>
                      <h3 className={`text-2xl sm:text-3xl font-semibold bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent relative z-10 ${headingFont}`}>
                      Unlock themed seasons, streak boosters, and mentor-led quests
                    </h3>
                      <p className="max-w-2xl text-sm text-slate-700 font-medium relative z-10">
                        Experience Acceptopia's living world where fresh challenges, guild upgrades, and reward drops keep your application journey energized.
                    </p>
                    <Link
                      to="/features"
                        className="relative z-10 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-6 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-white shadow-2xl shadow-purple-500/50 transition-all duration-300 hover:scale-[1.05] hover:shadow-purple-500/70"
                      >
                        <motion.span
                          animate={{ x: [0, 4, 0] }}
                          transition={{ 
                            duration: 1.5, 
                            repeat: Infinity, 
                            ease: "easeInOut" 
                          }}
                    >
                      Explore Full Feature Tour
                        </motion.span>
                      <HiArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="relative overflow-hidden py-20 sm:py-24 md:py-32 bg-white">
          {/* Elegant Background Pattern */}
          <div className="absolute inset-0 opacity-40">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.05),transparent_50%)]" />
            <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(to_right,rgba(59,130,246,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.03)_1px,transparent_1px)] bg-[size:4rem_4rem]" />
          </div>

          {/* Animated Background Accents */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div 
              animate={{ 
                scale: [1, 1.3, 1],
                opacity: [0.1, 0.2, 0.1],
                x: [0, 50, 0],
                y: [0, -30, 0],
              }}
              transition={{ 
                duration: 15, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className="absolute top-20 right-10 w-[500px] h-[500px] bg-gradient-to-br from-blue-400/20 via-cyan-400/15 to-transparent rounded-full blur-3xl" 
            />
            <motion.div 
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.08, 0.18, 0.08],
                x: [0, -40, 0],
                y: [0, 40, 0],
              }}
              transition={{ 
                duration: 18, 
                repeat: Infinity, 
                ease: "easeInOut",
                delay: 2
              }}
              className="absolute bottom-20 left-10 w-[600px] h-[600px] bg-gradient-to-br from-purple-400/20 via-pink-400/15 to-transparent rounded-full blur-3xl" 
            />
          </div>

          <div className="container relative mx-auto px-4 sm:px-6 md:px-8 lg:px-12 z-10">
            <div className="max-w-7xl mx-auto">
              {/* Header Section */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7 }}
                className="text-center mb-12 sm:mb-16 md:mb-20"
              >
                <motion.span 
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  whileHover={{ scale: 1.05 }}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white shadow-lg shadow-blue-500/30 mb-6"
                >
                  <HiSparkles className="w-3.5 h-3.5" />
                  Why Acceptopia
                </motion.span>
                <motion.h2 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent leading-tight mb-6 ${headingFont}`}
                >
                  Built to support every learner on the road to acceptance
                </motion.h2>
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="text-base sm:text-lg md:text-xl text-slate-600 leading-relaxed max-w-3xl mx-auto"
                >
                  Acceptopia blends gamified learning, curated resources, and a supportive community to help students stay motivated and informed throughout the admissions journey. Our platform adapts to your goals, celebrates achievements, and connects you with insights that matter.
                </motion.p>
              </motion.div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mb-12">
                {/* Feature Cards - Left 2 columns */}
                <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {aboutHighlights.map((item, index) => {
                    const Icon = item.icon;
                    return (
                    <motion.article
                      key={item.id}
                        initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.6, delay: index * 0.1 }}
                        whileHover={{ y: -8 }}
                        className="group relative"
                      >
                        <div className={`relative h-full rounded-2xl border-2 ${item.borderColor} bg-gradient-to-br ${item.bgGradient} p-6 sm:p-7 md:p-8 shadow-lg hover:shadow-2xl transition-all duration-500 flex flex-col overflow-hidden`}>
                          {/* Animated Top Border */}
                          <motion.div
                            className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${item.gradient}`}
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.2 + index * 0.1 }}
                          />
                          
                          {/* Glow Effect on Hover */}
                          <motion.div
                            className={`absolute -inset-1 bg-gradient-to-r ${item.gradient} opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500`}
                          />
                          
                          {/* Number Badge */}
                          <div className="flex items-start justify-between mb-5 relative z-10">
                              <motion.div 
                                whileHover={{ scale: 1.1, rotate: 5 }}
                              className={`flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${item.gradient} text-white font-bold text-lg shadow-lg shadow-black/10`}
                              >
                              {String(index + 1).padStart(2, '0')}
                              </motion.div>
                            <motion.div
                              whileHover={{ scale: 1.1, rotate: -5 }}
                              className={`p-3 rounded-xl bg-white/80 backdrop-blur-sm border-2 ${item.borderColor} shadow-md`}
                            >
                              <Icon className={`w-6 h-6 ${item.textColor}`} />
                            </motion.div>
                          </div>

                          {/* Content */}
                          <div className="flex flex-col gap-4 flex-grow relative z-10">
                              <motion.span 
                                whileHover={{ scale: 1.05 }}
                              className={`inline-flex items-center w-fit rounded-full ${item.badgeColor} px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] border-2`}
                              >
                              {item.badge}
                              </motion.span>
                            <h3 className={`text-xl sm:text-2xl font-bold text-slate-900 leading-tight ${headingFont}`}>
                              {item.title}
                            </h3>
                            <p className="text-sm sm:text-base text-slate-600 leading-relaxed flex-grow">
                              {item.description}
                            </p>
                          </div>

                          {/* Learn More Link */}
                            <motion.div 
                            className={`mt-6 pt-5 border-t-2 ${item.borderColor} relative z-10`}
                              whileHover={{ x: 5 }}
                            >
                            <div className={`flex items-center gap-2 text-sm font-semibold ${item.textColor} uppercase tracking-wider cursor-pointer`}>
                              <span>Learn More</span>
                              <motion.div
                                animate={{ x: [0, 4, 0] }}
                                transition={{ 
                                  duration: 1.5, 
                                  repeat: Infinity, 
                                  ease: "easeInOut" 
                                }}
                              >
                                <HiArrowRight className="w-4 h-4" />
                              </motion.div>
                            </div>
                            </motion.div>
                      </div>
                    </motion.article>
                    );
                  })}
                </div>

                {/* Acceptance Snapshot Card - Right Column */}
              <motion.div
                  initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  whileHover={{ scale: 1.02 }}
                  className="lg:col-span-1 relative group"
              >
                  <div className="relative h-full rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-white via-indigo-50/40 to-blue-50/40 p-6 sm:p-7 md:p-8 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden">
                  {/* Animated Background Gradient */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  />
                  
                  {/* Top Accent Line */}
                  <motion.div
                      className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-blue-500 to-purple-500"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                      transition={{ duration: 1 }}
                  />
                  
                    {/* Header */}
                    <div className="relative z-10 mb-6">
                      <div className="flex items-center justify-between mb-4">
                    <motion.h3 
                      whileHover={{ scale: 1.05 }}
                          className={`text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600 bg-clip-text text-transparent ${headingFont}`}
                    >
                      Acceptance Snapshot
                    </motion.h3>
                    <motion.span 
                          whileHover={{ scale: 1.1 }}
                      animate={{ 
                        boxShadow: [
                          '0 0 0 0 rgba(59, 130, 246, 0.4)',
                              '0 0 0 6px rgba(59, 130, 246, 0)',
                          '0 0 0 0 rgba(59, 130, 246, 0)',
                        ],
                      }}
                      transition={{ 
                        duration: 2, 
                        repeat: Infinity 
                      }}
                          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 px-3 py-1.5 text-xs font-semibold text-white shadow-lg"
                    >
                      <motion.span 
                            animate={{ opacity: [1, 0.3, 1] }}
                        transition={{ 
                          duration: 1.5, 
                          repeat: Infinity 
                        }}
                        className="h-2 w-2 rounded-full bg-white"
                      />
                      Live Data
                    </motion.span>
                  </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="relative z-10 grid grid-cols-2 gap-4 mb-6">
                    {[
                        { label: 'Avg. Application Lift', value: '37%', gradient: 'from-blue-500 to-cyan-500', bg: 'from-blue-50 to-cyan-50', border: 'border-blue-200' },
                        { label: 'Community Events Monthly', value: '18+', gradient: 'from-purple-500 to-pink-500', bg: 'from-purple-50 to-pink-50', border: 'border-purple-200' },
                        { label: 'Mentor Sessions Booked', value: '3,200', gradient: 'from-indigo-500 to-blue-500', bg: 'from-indigo-50 to-blue-50', border: 'border-indigo-200' },
                        { label: 'Success Stories Shared', value: '4,500+', gradient: 'from-emerald-500 to-teal-500', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
                    ].map((metric, idx) => (
                      <motion.div
                        key={metric.label}
                          initial={{ opacity: 0, scale: 0.9 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, delay: 0.1 + idx * 0.1 }}
                        whileHover={{ scale: 1.05, y: -4 }}
                          className={`rounded-xl bg-gradient-to-br ${metric.bg} p-4 text-center border-2 ${metric.border} hover:shadow-lg transition-all duration-300`}
                      >
                        <motion.div 
                            animate={{ scale: [1, 1.08, 1] }}
                          transition={{ 
                              duration: 2.5, 
                            repeat: Infinity, 
                            ease: "easeInOut",
                              delay: idx * 0.4
                          }}
                            className={`text-2xl sm:text-3xl font-bold bg-gradient-to-r ${metric.gradient} bg-clip-text text-transparent mb-2`}
                        >
                          {metric.value}
                        </motion.div>
                          <div className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-slate-600 leading-tight">
                          {metric.label}
                      </div>
                      </motion.div>
                    ))}
                  </div>

                    {/* Testimonial */}
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                      className={`relative z-10 rounded-xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/90 via-blue-50/90 to-purple-50/90 p-5 shadow-md backdrop-blur-sm`}
                  >
                    <div className="flex items-start gap-3">
                      <motion.div
                          animate={{ rotate: [0, 8, -8, 0] }}
                        transition={{ 
                            duration: 5, 
                          repeat: Infinity, 
                          ease: "easeInOut" 
                        }}
                          className="text-4xl text-indigo-400 font-serif leading-none mt-1"
                      >
                        "
                      </motion.div>
                      <div className="flex-1">
                          <p className="text-sm sm:text-base text-slate-700 leading-relaxed italic mb-3 font-medium">
                          Acceptopia's personalized challenges and accountability loop gave me the clarity I needed during application crunch time.
                        </p>
                          <p className="text-xs sm:text-sm font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                          — Jordan P., Stanford Admit
                        </p>
                  </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100">
          <div className="container mx-auto px-6 sm:px-8 lg:px-12">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="text-center mb-8 sm:mb-12 md:mb-16"
              >
                <h2 className={`text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 sm:mb-4 px-2 ${headingFont}`}>
                  How It{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                    Works
                  </span>
                </h2>
                <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto px-4">
                  Start your journey in just a few simple steps
                </p>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                {howItWorks.map((step, index) => (
                  <motion.div
                    key={step.step}
                    initial={{ opacity: 0, y: 50, scale: 0.9 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ 
                      duration: 0.6, 
                      delay: index * 0.15,
                      type: "spring",
                      stiffness: 100,
                      damping: 15
                    }}
                    className="relative group"
                  >
            <motion.div 
              animate={{ 
                        y: [0, -8, 0],
              }}
              transition={{ 
                        duration: 3,
                repeat: Infinity, 
                        ease: "easeInOut",
                        delay: index * 0.3 + 0.6
                      }}
                      whileHover={{ 
                        y: -12,
                        scale: 1.05,
                        transition: { duration: 0.3 }
                      }}
                      className="relative"
                    >
                    {/* Animated Background Glow */}
                    <motion.div
                      animate={{
                        opacity: [0.3, 0.6, 0.3],
                        scale: [1, 1.05, 1],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: index * 0.2
                      }}
                      className={`absolute -inset-1 bg-gradient-to-r ${step.colors.glow} rounded-xl sm:rounded-2xl blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-500`}
                    />
                    
                    <motion.div 
                      className={`bg-gradient-to-br ${step.colors.bgGradient} rounded-xl sm:rounded-2xl shadow-xl p-6 sm:p-8 border-2 border-gray-200 text-center relative z-10 overflow-hidden`}
                      whileHover={{
                        boxShadow: `0 25px 50px -12px ${step.colors.shadow}`,
                        borderColor: step.colors.border,
                        borderWidth: '2px'
                      }}
                    >
                      {/* Shimmer Effect */}
                      <motion.div
                        className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
                        style={{
                          background: `linear-gradient(90deg, transparent, ${step.colors.shimmer}, transparent)`,
                        }}
                      />
                      
                      {/* Animated Number */}
            <motion.div 
              animate={{ 
                          scale: [1, 1.1, 1],
                          rotate: [0, 5, -5, 0],
                        }}
                        transition={{
                          duration: 4,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: index * 0.2
                        }}
                        className={`text-4xl sm:text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${step.colors.gradientText} mb-3 sm:mb-4 relative`}
                      >
                        <motion.span
                          animate={{
                            backgroundPosition: ['0%', '100%', '0%'],
                          }}
                          transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: "linear"
                          }}
                          style={{
                            background: `linear-gradient(90deg, ${step.colors.numberGradient.join(', ')})`,
                            backgroundSize: '200% 100%',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text',
                          }}
                        >
                          {step.step}
                        </motion.span>
                      </motion.div>
                      
                      {/* Title with Hover Effect */}
                      <motion.h3 
                        className={`text-lg sm:text-xl font-extrabold mb-2 sm:mb-3 ${headingFont} relative bg-gradient-to-r ${step.colors.gradientText} bg-clip-text text-transparent`}
                        whileHover={{ scale: 1.05 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        {step.title}
                      </motion.h3>
                      
                      {/* Description */}
                      <motion.p 
                        className="text-sm sm:text-base text-gray-700 font-medium"
                        initial={{ opacity: 0.9 }}
                        whileHover={{ opacity: 1 }}
                      >
                        {step.description}
                      </motion.p>
                      
                      {/* Animated Decorative Elements */}
                      <div className="absolute top-2 right-2 w-20 h-20 opacity-20 group-hover:opacity-30 transition-opacity">
                        <motion.div
                          animate={{
                            rotate: 360,
                scale: [1, 1.2, 1],
              }}
              transition={{ 
                            duration: 8,
                            repeat: Infinity,
                            ease: "linear"
                          }}
                          className={`w-full h-full rounded-full bg-gradient-to-br ${step.colors.decorative} blur-2xl`}
                        />
                      </div>
                      
                      {/* Gradient Border Effect */}
                      <motion.div
                        className={`absolute inset-0 rounded-xl sm:rounded-2xl bg-gradient-to-r ${step.colors.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-500 -z-10`}
                      />
                      
                      {/* Top Gradient Stripe */}
                      <div className={`absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${step.colors.gradient} rounded-t-xl sm:rounded-t-2xl`} />
                    </motion.div>
                    
                    {/* Animated Arrow */}
                    {index < howItWorks.length - 1 && (
                      <motion.div 
                        className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-0"
                        animate={{
                          x: [0, 8, 0],
                          opacity: [0.5, 1, 0.5],
                        }}
                        transition={{
                          duration: 2,
                repeat: Infinity, 
                ease: "easeInOut",
                          delay: index * 0.3
                        }}
                      >
                        <motion.div
                          whileHover={{ scale: 1.3, x: 5 }}
                          transition={{ type: "spring", stiffness: 400 }}
                        >
                          <HiArrowRight className={`w-6 h-6 sm:w-8 sm:h-8 ${step.colors.arrow} drop-shadow-lg`} />
                        </motion.div>
                      </motion.div>
                    )}
                    </motion.div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="relative py-16 sm:py-20 md:py-24 lg:py-28 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 overflow-hidden">
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              animate={{
                scale: [1, 1.4, 1],
                rotate: [0, 90, 0],
                x: [0, 40, 0],
                opacity: [0.2, 0.4, 0.2],
              }}
              transition={{
                duration: 12,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute top-0 left-0 h-80 w-80 rounded-full bg-gradient-to-br from-purple-300/30 via-pink-300/20 to-rose-300/30 blur-3xl"
            />
            <motion.div
              animate={{
                scale: [1, 1.3, 1],
                rotate: [0, -90, 0],
                x: [0, -30, 0],
                opacity: [0.15, 0.35, 0.15],
              }}
              transition={{
                duration: 15,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-gradient-to-br from-blue-300/30 via-indigo-300/20 to-purple-300/30 blur-3xl"
            />
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  y: [0, -40, 0],
                  x: [0, Math.sin(i) * 25, 0],
                  opacity: [0.1, 0.3, 0.1],
                  scale: [1, 1.3, 1],
                }}
                transition={{
                  duration: 4 + i * 0.5,
                  repeat: Infinity,
                  delay: i * 0.3,
                  ease: "easeInOut"
                }}
                className="absolute rounded-full"
                style={{
                  left: `${5 + i * 12}%`,
                  top: `${10 + (i % 4) * 25}%`,
                  width: `${6 + (i % 3) * 3}px`,
                  height: `${6 + (i % 3) * 3}px`,
                  background: i % 3 === 0 
                    ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.4), rgba(236, 72, 153, 0.4))'
                    : i % 3 === 1
                    ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.4), rgba(139, 92, 246, 0.4))'
                    : 'linear-gradient(135deg, rgba(236, 72, 153, 0.4), rgba(59, 130, 246, 0.4))',
                }}
              />
            ))}
          </div>

          <div className="container relative mx-auto px-6 sm:px-8 lg:px-12 z-10">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="text-center mb-12 sm:mb-16 md:mb-20"
              >
                <motion.span 
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-100 via-pink-100 to-blue-100 border-2 border-purple-200/50 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-purple-700 mb-6 shadow-lg"
                >
                  <motion.div
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                >
                    <HiSparkles className="h-4 w-4 text-purple-600" />
                  </motion.div>
                  Testimonials
                </motion.span>
                <motion.h2 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                  className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 px-2 ${headingFont}`}
                >
                  Loved by{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600">
                    Students
                  </span>
                </motion.h2>
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 }}
                  className="text-base sm:text-lg md:text-xl text-slate-700 max-w-2xl mx-auto px-4 font-medium"
                >
                  See what our community has to say about their experience
                </motion.p>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {testimonials.map((testimonial, index) => {
                  const colorSchemes = [
                    { 
                      bg: 'from-purple-100/90 via-pink-100/90 to-rose-100/90',
                      border: 'border-purple-200/50',
                      glow: 'from-purple-400/30 via-pink-400/20 to-rose-400/30',
                      text: 'text-purple-700',
                      divider: 'border-purple-200',
                      nameGradient: 'from-purple-700 via-pink-700 to-rose-700',
                    },
                    { 
                      bg: 'from-blue-100/90 via-cyan-100/90 to-indigo-100/90',
                      border: 'border-blue-200/50',
                      glow: 'from-blue-400/30 via-cyan-400/20 to-indigo-400/30',
                      text: 'text-blue-700',
                      divider: 'border-blue-200',
                      nameGradient: 'from-blue-700 via-cyan-700 to-indigo-700',
                    },
                    { 
                      bg: 'from-emerald-100/90 via-teal-100/90 to-cyan-100/90',
                      border: 'border-emerald-200/50',
                      glow: 'from-emerald-400/30 via-teal-400/20 to-cyan-400/30',
                      text: 'text-emerald-700',
                      divider: 'border-emerald-200',
                      nameGradient: 'from-emerald-700 via-teal-700 to-cyan-700',
                    },
                  ];
                  const colors = colorSchemes[index % colorSchemes.length];
                  
                  return (
                    <motion.div
                      key={testimonial.name}
                      initial={{ opacity: 0, y: 40, rotateY: -15 }}
                      whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                    viewport={{ once: true }}
                      transition={{ 
                        duration: 0.6, 
                        delay: index * 0.15,
                        type: "spring",
                        stiffness: 100
                      }}
                      whileHover={{ y: -10, rotateY: 5, scale: 1.03 }}
                      className={`group relative bg-gradient-to-br ${colors.bg} backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-xl hover:shadow-2xl p-6 sm:p-8 border-2 ${colors.border} transition-all overflow-hidden`}
                      style={{ perspective: '1000px' }}
                    >
                      {/* Animated Background Glow */}
                        <motion.div
                        animate={{
                          scale: [1, 1.4, 1],
                          rotate: [0, 180, 360],
                          opacity: [0.2, 0.4, 0.2],
                        }}
                        transition={{
                          duration: 8,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                        className={`absolute -top-20 -right-20 h-40 w-40 rounded-full bg-gradient-to-br ${colors.glow} blur-3xl`}
                        />
                        
                      {/* Shimmer Effect */}
                        <motion.div
                        className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
                        style={{
                          background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.5), transparent)',
                        }}
                      />
                      
                      {/* Floating Stars */}
                      <div className="flex items-center gap-1 mb-4 sm:mb-5 relative z-10">
                        {[...Array(testimonial.rating)].map((_, i) => (
                            <motion.div
                            key={i}
                            initial={{ scale: 0, rotate: -180 }}
                            whileInView={{ scale: 1, rotate: 0 }}
                              viewport={{ once: true }}
                            whileHover={{ 
                              scale: [1, 1.3, 1],
                              rotate: [0, 180, 360],
                            }}
                            animate={{
                              y: [0, -5, 0],
                            }}
                                transition={{ 
                              delay: index * 0.15 + i * 0.1,
                              type: "spring",
                              stiffness: 200,
                              y: {
                                  duration: 2, 
                                  repeat: Infinity, 
                                delay: i * 0.2,
                                ease: "easeInOut"
                              }
                                }}
                          >
                            <HiStar className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400 fill-current drop-shadow-lg" />
                            </motion.div>
                      ))}
                    </div>
                      
                      {/* Quote */}
                      <motion.p 
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.15 + 0.3 }}
                        className="text-sm sm:text-base text-slate-700 mb-5 sm:mb-6 leading-relaxed italic font-medium relative z-10"
                      >
                        "{testimonial.content}"
                      </motion.p>
                      
                      {/* Author Info */}
                      <div className={`border-t-2 ${colors.divider} pt-4 sm:pt-5 relative z-10`}>
                        <motion.p 
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: index * 0.15 + 0.4 }}
                          className={`font-bold text-sm sm:text-base bg-gradient-to-r ${colors.nameGradient} bg-clip-text text-transparent mb-1 ${headingFont}`}
                        >
                          {testimonial.name}
                        </motion.p>
                        <motion.p 
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: index * 0.15 + 0.5 }}
                          className="text-xs sm:text-sm text-slate-600 font-medium"
                        >
                          {testimonial.role}
                        </motion.p>
                        </div>
                      
                      {/* Decorative Elements */}
                      <motion.div
                        animate={{
                          rotate: [0, 360],
                          scale: [1, 1.2, 1],
                        }}
                        transition={{
                          duration: 20,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                        className={`absolute -bottom-10 -right-10 h-24 w-24 rounded-full bg-gradient-to-br ${colors.glow} blur-2xl opacity-30`}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Contact & Support Section */}
        <section id="support" className="relative overflow-hidden py-20 sm:py-24 md:py-28 lg:py-32 bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50">
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
              <motion.div
              animate={{
                scale: [1, 1.3, 1],
                rotate: [0, 90, 0],
                x: [0, 50, 0],
                y: [0, 30, 0],
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: 15,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute top-0 left-0 h-96 w-96 rounded-full bg-gradient-to-br from-purple-400/40 via-pink-400/30 to-rose-400/40 blur-3xl"
            />
                  <motion.div
              animate={{
                scale: [1, 1.4, 1],
                rotate: [0, -90, 0],
                x: [0, -40, 0],
                y: [0, -20, 0],
                opacity: [0.25, 0.5, 0.25],
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute top-1/4 right-0 h-80 w-80 rounded-full bg-gradient-to-br from-blue-400/40 via-cyan-400/30 to-indigo-400/40 blur-3xl"
                  />
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 45, 0],
                x: [0, 30, 0],
                y: [0, -30, 0],
                opacity: [0.2, 0.45, 0.2],
              }}
                    transition={{ 
                duration: 18,
                      repeat: Infinity, 
                      ease: "easeInOut" 
                    }}
              className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-gradient-to-br from-indigo-400/40 via-purple-400/30 to-violet-400/40 blur-3xl"
            />
                  <motion.div
              animate={{
                scale: [1, 1.5, 1],
                rotate: [0, -45, 0],
                opacity: [0.15, 0.35, 0.15],
              }}
              transition={{
                duration: 22,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-gradient-to-br from-rose-400/30 via-pink-400/25 to-purple-400/30 blur-3xl"
            />
            </div>
          
          {/* Floating Particles */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -30, 0],
                x: [0, Math.sin(i) * 20, 0],
                opacity: [0.1, 0.3, 0.1],
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 3 + i,
                repeat: Infinity,
                delay: i * 0.5,
                ease: "easeInOut"
              }}
              className="absolute rounded-full"
              style={{
                left: `${10 + i * 15}%`,
                top: `${20 + (i % 3) * 30}%`,
                width: `${8 + (i % 3) * 4}px`,
                height: `${8 + (i % 3) * 4}px`,
                background: i % 2 === 0 
                  ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.4), rgba(59, 130, 246, 0.4))'
                  : 'linear-gradient(135deg, rgba(236, 72, 153, 0.4), rgba(139, 92, 246, 0.4))',
              }}
            />
          ))}

          <div className="container relative mx-auto px-4 sm:px-6 md:px-8 lg:px-12 z-10">
            {/* Section Header */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              className="text-center mb-12 sm:mb-16 md:mb-20 max-w-4xl mx-auto"
            >
              <motion.span
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-100 via-pink-100 to-blue-100 border-2 border-purple-200/50 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-purple-700 mb-6 shadow-lg backdrop-blur-sm"
              >
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                >
                  <HiSparkles className="h-4 w-4 text-purple-600" />
              </motion.div>
                Contact & Support
              </motion.span>
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent ${headingFont}`}
              >
                Expert Support When You Need It
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-lg sm:text-xl md:text-2xl text-slate-700 leading-relaxed max-w-3xl mx-auto font-medium"
              >
                Our dedicated support team combines expert guidance, personalized coaching, and a thriving community to ensure your success.
              </motion.p>
              
              {/* Key Features */}
                  <motion.div
                initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="flex flex-wrap justify-center gap-4 mt-10"
              >
                <motion.div
                  whileHover={{ scale: 1.1, y: -3 }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-200 rounded-xl shadow-md hover:shadow-lg transition-all"
                >
                  <motion.div
                    animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-green-500"
                  />
                  <span className="text-sm font-bold text-emerald-700">24h Response Time</span>
                  </motion.div>
                <motion.div
                  whileHover={{ scale: 1.1, y: -3 }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl shadow-md hover:shadow-lg transition-all"
                >
                  <motion.div
                    animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
                    transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                    className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500"
                  />
                  <span className="text-sm font-bold text-blue-700">Human Support</span>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.1, y: -3 }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-xl shadow-md hover:shadow-lg transition-all"
                >
                  <motion.div
                    animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
                    transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}
                    className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                  />
                  <span className="text-sm font-bold text-indigo-700">Global Coverage</span>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Support Cards Grid */}
            <div className="max-w-7xl mx-auto">
              {/* Always-On Guidance Banner */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                whileHover={{ y: -5, scale: 1.01 }}
                className="group relative mb-8 rounded-2xl border-2 border-purple-200/50 bg-gradient-to-r from-purple-100/80 via-indigo-100/80 to-blue-100/80 backdrop-blur-xl p-6 sm:p-8 shadow-xl hover:shadow-2xl transition-all overflow-hidden"
              >
                {/* Shimmer Effect */}
                <motion.div
                  className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
                  style={{
                    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent)',
                  }}
                />
                
                {/* Animated Background Glow */}
                  <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.5, 0.3],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="absolute inset-0 bg-gradient-to-r from-purple-400/20 via-indigo-400/20 to-blue-400/20 blur-2xl"
                />
                
                <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <motion.div
                      whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.1 }}
                      transition={{ duration: 0.5 }}
                      className="flex-shrink-0 h-14 w-14 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 flex items-center justify-center shadow-xl group-hover:shadow-2xl transition-all"
                    >
                      <HiShieldCheck className="h-7 w-7 text-white" />
                    </motion.div>
                    <div>
                      <h3 className={`text-xl font-bold bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-700 bg-clip-text text-transparent mb-1 ${headingFont}`}>
                        Always-On Guidance
                      </h3>
                      <p className="text-slate-700 text-sm font-medium">Coaches, mentors, and peers ready to help you succeed</p>
                    </div>
                    </div>
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-300 rounded-xl shadow-md"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="h-3 w-3 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 shadow-lg"
                    />
                    <span className="text-sm font-bold text-emerald-700">Live Now</span>
                  </motion.div>
              </div>
              </motion.div>

              {/* Support Options Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

                {supportHighlights.slice(0, 2).map(({ id, title, description, icon: Icon, cta, href }, index) => {
                  const colors = [
                    { bg: 'from-emerald-500 via-teal-500 to-cyan-500', text: 'text-emerald-600', border: 'border-emerald-200', hover: 'hover:border-emerald-300', glow: 'from-emerald-400/30 via-teal-400/20 to-cyan-400/30' },
                    { bg: 'from-blue-500 via-indigo-500 to-purple-500', text: 'text-blue-600', border: 'border-blue-200', hover: 'hover:border-blue-300', glow: 'from-blue-400/30 via-indigo-400/20 to-purple-400/30' },
                  ];
                  const colorScheme = colors[index];
                  
                  return (
                    <motion.a
                      key={id}
                      href={href}
                      initial={{ opacity: 0, y: 30, rotateY: -15 }}
                      whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                viewport={{ once: true }}
                      transition={{ delay: index * 0.15, type: "spring", stiffness: 100 }}
                      whileHover={{ y: -8, rotateY: 2, scale: 1.02 }}
                      className="group relative flex flex-col rounded-2xl border-2 bg-white/90 backdrop-blur-sm p-6 sm:p-8 shadow-lg hover:shadow-2xl transition-all overflow-hidden"
                      style={{ perspective: '1000px' }}
                      {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {/* Animated Background Glow */}
                      <motion.div
                        animate={{
                          scale: [1, 1.3, 1],
                          opacity: [0.2, 0.4, 0.2],
                          rotate: [0, 180, 360],
                        }}
                        transition={{
                          duration: 8,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                        className={`absolute -top-20 -right-20 h-40 w-40 rounded-full bg-gradient-to-br ${colorScheme.glow} blur-3xl`}
                      />
                      
                      {/* Shimmer Effect */}
              <motion.div
                        className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
                        style={{
                          background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.5), transparent)',
                        }}
                      />
                      
                      <div className="relative z-10 flex items-start gap-4 mb-4">
                        <motion.div
                          whileHover={{ rotate: [0, -15, 15, -15, 0], scale: 1.15 }}
                          transition={{ duration: 0.5 }}
                          className={`flex-shrink-0 h-14 w-14 rounded-xl bg-gradient-to-br ${colorScheme.bg} flex items-center justify-center shadow-xl group-hover:shadow-2xl transition-all`}
                        >
                          <Icon className="h-7 w-7 text-white" />
                        </motion.div>
                        <div className="flex-1">
                          <h3 className={`text-lg font-bold bg-gradient-to-r ${colorScheme.bg} bg-clip-text text-transparent mb-2 ${headingFont}`}>
                            {title}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed font-medium">{description}</p>
                      </div>
                    </div>
                      <div className="mt-auto pt-4 border-t border-slate-200 relative z-10">
                        <motion.span
                          whileHover={{ x: 5 }}
                          className={`inline-flex items-center gap-2 text-sm font-bold ${colorScheme.text} group-hover:scale-105 transition-all`}
                        >
                          {cta}
                          <motion.div
                            animate={{ x: [0, 4, 0] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          >
                            <HiArrowRight className="h-4 w-4" />
                          </motion.div>
                        </motion.span>
                      </div>
                    </motion.a>
                  );
                })}
                  </div>

              {/* Community Card - Full Width */}
                  {(() => {
                    const CommunityIcon = supportHighlights[2].icon;
                    return (
                  <motion.a
                        href={supportHighlights[2].href}
                        target="_blank"
                        rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 100 }}
                    whileHover={{ y: -6, scale: 1.01 }}
                    className="group relative flex flex-col sm:flex-row items-center justify-between gap-6 rounded-2xl border-2 border-purple-200/50 bg-gradient-to-r from-purple-100/90 via-pink-100/90 to-rose-100/90 backdrop-blur-xl p-6 sm:p-8 shadow-xl hover:shadow-2xl transition-all overflow-hidden"
                  >
                    {/* Animated Background Elements */}
                    <motion.div
                      animate={{
                        scale: [1, 1.4, 1],
                        rotate: [0, 90, 0],
                        opacity: [0.2, 0.4, 0.2],
                      }}
                      transition={{
                        duration: 6,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className="absolute -left-10 top-0 h-32 w-32 rounded-full bg-gradient-to-br from-purple-400/40 via-pink-400/30 to-rose-400/40 blur-2xl"
                    />
                    <motion.div
                      animate={{
                        scale: [1, 1.3, 1],
                        rotate: [0, -90, 0],
                        opacity: [0.2, 0.35, 0.2],
                      }}
                      transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                      className="absolute -right-10 bottom-0 h-40 w-40 rounded-full bg-gradient-to-br from-indigo-400/40 via-purple-400/30 to-pink-400/40 blur-2xl"
                    />

                    {/* Shimmer Effect */}
              <motion.div
                      className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
                      style={{
                        background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent)',
                      }}
                    />
                    
                    <div className="relative z-10 flex items-center gap-5 flex-1">
                      <motion.div
                        whileHover={{ rotate: [0, -15, 15, -15, 0], scale: 1.15 }}
                        transition={{ duration: 0.5 }}
                        className="flex-shrink-0 h-16 w-16 rounded-xl bg-gradient-to-br from-purple-600 via-pink-600 to-rose-600 flex items-center justify-center shadow-xl group-hover:shadow-2xl transition-all"
                      >
                        <CommunityIcon className="h-8 w-8 text-white" />
                      </motion.div>
                      <div>
                        <h3 className={`text-xl font-bold bg-gradient-to-r from-purple-700 via-pink-700 to-rose-700 bg-clip-text text-transparent mb-1 ${headingFont}`}>
                          {supportHighlights[2].title}
                        </h3>
                        <p className="text-sm text-slate-700 font-medium">{supportHighlights[2].description}</p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1, x: 5 }}
                      whileTap={{ scale: 0.95 }}
                      className="relative z-10 px-8 py-4 bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 whitespace-nowrap overflow-hidden group/btn"
                    >
                      <motion.div
                        animate={{
                          x: ['-100%', '100%'],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                      />
                      <span className="relative z-10">{supportHighlights[2].cta}</span>
                      <motion.div
                        animate={{ x: [0, 5, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="relative z-10"
                      >
                        <HiArrowRight className="h-5 w-5" />
                      </motion.div>
                    </motion.button>
                  </motion.a>
                );
              })()}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
});

Homepage.displayName = 'Homepage';

export default Homepage;

