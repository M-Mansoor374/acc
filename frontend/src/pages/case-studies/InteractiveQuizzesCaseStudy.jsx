import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { HiLightBulb, HiArrowLeft, HiCheckCircle, HiChartBar, HiStar, HiUsers, HiFire } from 'react-icons/hi';
import GuestHeader from '../../components/GuestHeader';
import Footer from '../../components/Footer';

const InteractiveQuizzesCaseStudy = () => {
  const navigate = useNavigate();
  const [hoveredCard, setHoveredCard] = useState(null);

  const stats = [
    { label: 'Average Score Improvement', value: '42%', icon: HiChartBar },
    { label: 'Active Users', value: '15K+', icon: HiUsers },
    { label: 'Quizzes Completed', value: '250K+', icon: HiFire },
    { label: 'User Satisfaction', value: '4.8/5', icon: HiStar },
  ];

  const features = [
    {
      title: 'Adaptive Difficulty',
      description: 'Questions adjust based on your performance, ensuring optimal challenge level.',
      icon: '🎯',
    },
    {
      title: 'Real-time Feedback',
      description: 'Instant explanations help you understand concepts immediately after answering.',
      icon: '⚡',
    },
    {
      title: 'XP & Rewards',
      description: 'Earn experience points and unlock achievements as you progress.',
      icon: '🏆',
    },
    {
      title: 'Progress Tracking',
      description: 'Visual analytics show your improvement over time across all topics.',
      icon: '📊',
    },
  ];

  const benefits = [
    'Improved retention rates by 65% compared to traditional study methods',
    'Average study time reduced by 30% while maintaining comprehension',
    '95% of users report increased confidence in their knowledge',
    'Engagement rates 3x higher than passive reading materials',
  ];

  // 3D Card Component
  const Card3D = ({ children, index }) => {
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x, { stiffness: 500, damping: 100 });
    const mouseYSpring = useSpring(y, { stiffness: 500, damping: 100 });

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['17.5deg', '-17.5deg']);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-17.5deg', '17.5deg']);

    const handleMouseMove = (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const xPct = mouseX / width - 0.5;
      const yPct = mouseY / height - 0.5;
      x.set(xPct);
      y.set(yPct);
    };

    const handleMouseLeave = () => {
      x.set(0);
      y.set(0);
    };

    return (
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative"
      >
        <div
          style={{
            transform: 'translateZ(75px)',
            transformStyle: 'preserve-3d',
          }}
        >
          {children}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50">
      <GuestHeader />
      
      {/* Hero Section with Enhanced 3D Effects */}
      <section className="relative overflow-hidden pt-24 pb-16 sm:pt-32 sm:pb-24 bg-gradient-to-br from-yellow-100 via-amber-100 to-orange-100">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute top-20 left-10 w-96 h-96 bg-gradient-to-br from-yellow-400/30 to-orange-500/30 rounded-full blur-3xl"
          />
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              rotate: [0, -90, 0],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-br from-orange-400/30 to-amber-500/30 rounded-full blur-3xl"
          />
        </div>
        
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 z-10">
          <motion.button
            onClick={() => navigate(-1)}
            className="mb-8 flex items-center gap-2 text-slate-700 hover:text-orange-600 transition-colors group"
            whileHover={{ x: -5, scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <HiArrowLeft className="w-5 h-5 group-hover:text-orange-600 transition-colors" />
            <span className="font-semibold">Back</span>
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 15 }}
              whileHover={{ 
                scale: 1.1, 
                rotate: [0, -10, 10, -10, 0],
                boxShadow: "0 25px 50px -12px rgba(251, 146, 60, 0.5)"
              }}
              className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-yellow-400 via-orange-500 to-amber-500 text-white shadow-2xl shadow-orange-400/60 mb-8 relative overflow-hidden group"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
              <HiLightBulb className="w-12 h-12 relative z-10 group-hover:scale-110 transition-transform" />
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold bg-gradient-to-r from-slate-900 via-orange-700 to-amber-800 bg-clip-text text-transparent mb-6 leading-tight"
            >
              Interactive Quizzes
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-xl sm:text-2xl text-slate-800 leading-relaxed mb-8 font-medium"
            >
              Transform your learning experience with engaging, adaptive quizzes that make knowledge retention effortless and rewarding.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Stats Section with 3D Cards */}
      <section className="py-20 bg-gradient-to-br from-white via-amber-50/30 to-orange-50/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card3D key={stat.label} index={index}>
                  <motion.div
                    initial={{ opacity: 0, y: 20, rotateX: -15 }}
                    whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
                    whileHover={{ 
                      scale: 1.05,
                      boxShadow: "0 20px 40px -12px rgba(251, 146, 60, 0.4)"
                    }}
                    className="text-center p-8 rounded-3xl bg-gradient-to-br from-white via-yellow-50/50 to-orange-50/50 border-2 border-orange-200/50 shadow-xl hover:shadow-2xl transition-all relative overflow-hidden group cursor-pointer"
                    onMouseEnter={() => setHoveredCard(index)}
                    onMouseLeave={() => setHoveredCard(null)}
                  >
                    <motion.div
                      animate={hoveredCard === index ? { rotate: 360, scale: 1.2 } : { rotate: 0, scale: 1 }}
                      transition={{ duration: 0.5 }}
                      className="absolute inset-0 bg-gradient-to-br from-yellow-400/0 via-orange-500/0 to-amber-500/0 group-hover:from-yellow-400/10 group-hover:via-orange-500/10 group-hover:to-amber-500/10 transition-all duration-500"
                    />
                    <motion.div
                      whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                      className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 via-orange-500 to-amber-500 text-white mb-6 shadow-lg relative z-10"
                    >
                      <Icon className="w-8 h-8" />
                    </motion.div>
                    <motion.div
                      animate={hoveredCard === index ? { scale: 1.1 } : { scale: 1 }}
                      className="text-4xl font-extrabold bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-600 bg-clip-text text-transparent mb-3 relative z-10"
                    >
                      {stat.value}
                    </motion.div>
                    <div className="text-sm font-semibold text-slate-700 relative z-10">{stat.label}</div>
                  </motion.div>
                </Card3D>
              );
            })}
          </div>
        </div>
      </section>

      {/* Problem & Solution with 3D Flip Effect */}
      <section className="py-24 bg-gradient-to-br from-slate-50 via-amber-50/20 to-orange-50/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8 lg:gap-12">
            <Card3D>
              <motion.div
                initial={{ opacity: 0, x: -50, rotateY: -15 }}
                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.02, rotateY: 5 }}
                className="p-10 rounded-3xl bg-gradient-to-br from-white to-red-50/30 border-2 border-red-200 shadow-2xl hover:shadow-red-300/50 transition-all relative overflow-hidden group"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-red-200/30 to-pink-200/30 rounded-full blur-2xl"
                />
                <h2 className="text-3xl font-bold text-slate-900 mb-6 flex items-center gap-3 relative z-10">
                  <motion.span
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-4xl"
                  >
                    ❌
                  </motion.span>
                  <span>The Problem</span>
                </h2>
                <p className="text-slate-700 leading-relaxed mb-6 text-lg relative z-10">
                  Traditional study methods often lead to passive learning, where information is read but not truly understood or retained. Students struggle with:
                </p>
                <ul className="space-y-4 relative z-10">
                  {[
                    'Low engagement and motivation',
                    'Difficulty tracking progress',
                    'Ineffective knowledge retention',
                    'Lack of immediate feedback',
                  ].map((item, idx) => (
                    <motion.li
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      whileHover={{ x: 5, scale: 1.02 }}
                      className="flex items-start gap-3 text-slate-700 text-base group/item"
                    >
                      <motion.span
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: idx * 0.2 }}
                        className="text-red-500 mt-1 text-xl font-bold"
                      >
                        •
                      </motion.span>
                      <span className="group-hover/item:text-red-600 transition-colors">{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </Card3D>

            <Card3D>
              <motion.div
                initial={{ opacity: 0, x: 50, rotateY: 15 }}
                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.02, rotateY: -5 }}
                className="p-10 rounded-3xl bg-gradient-to-br from-yellow-50 via-orange-50 to-amber-50 border-2 border-orange-300 shadow-2xl hover:shadow-orange-300/50 transition-all relative overflow-hidden group"
              >
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute -bottom-20 -left-20 w-40 h-40 bg-gradient-to-br from-orange-200/30 to-yellow-200/30 rounded-full blur-2xl"
                />
                <h2 className="text-3xl font-bold text-slate-900 mb-6 flex items-center gap-3 relative z-10">
                  <motion.span
                    animate={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-4xl"
                  >
                    ✅
                  </motion.span>
                  <span>Our Solution</span>
                </h2>
                <p className="text-slate-700 leading-relaxed mb-6 text-lg relative z-10">
                  Acceptopia's Interactive Quizzes revolutionize learning through:
                </p>
                <ul className="space-y-4 relative z-10">
                  {[
                    'Gamified experience with XP and rewards',
                    'Adaptive difficulty matching your level',
                    'Real-time feedback and explanations',
                    'Comprehensive progress analytics',
                  ].map((item, idx) => (
                    <motion.li
                      key={idx}
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      whileHover={{ x: -5, scale: 1.02 }}
                      className="flex items-start gap-3 text-slate-700 text-base group/item"
                    >
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: idx * 0.2 }}
                      >
                        <HiCheckCircle className="w-6 h-6 text-orange-500 mt-0.5 flex-shrink-0 group-hover/item:text-orange-600 transition-colors" />
                      </motion.div>
                      <span className="group-hover/item:text-orange-600 transition-colors">{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </Card3D>
          </div>
        </div>
      </section>

      {/* Key Features with Enhanced 3D Cards */}
      <section className="py-24 bg-gradient-to-br from-white via-yellow-50/20 to-orange-50/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <motion.h2
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="text-4xl sm:text-5xl font-extrabold bg-gradient-to-r from-slate-900 via-orange-700 to-amber-800 bg-clip-text text-transparent mb-6"
            >
              Key Features
            </motion.h2>
            <p className="text-xl sm:text-2xl text-slate-700 max-w-2xl mx-auto font-medium">
              Everything you need to master any topic through interactive learning
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-10 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <Card3D key={feature.title} index={index}>
                <motion.div
                  initial={{ opacity: 0, y: 50, rotateX: -20 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15, type: "spring", stiffness: 100 }}
                  whileHover={{ 
                    scale: 1.05,
                    boxShadow: "0 25px 50px -12px rgba(251, 146, 60, 0.4)"
                  }}
                  className="p-10 rounded-3xl bg-gradient-to-br from-white via-yellow-50/50 to-orange-50/50 border-2 border-orange-200/50 shadow-xl hover:shadow-2xl transition-all relative overflow-hidden group cursor-pointer"
                  onMouseEnter={() => setHoveredCard(`feature-${index}`)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <motion.div
                    animate={hoveredCard === `feature-${index}` ? { 
                      scale: 1.2,
                      rotate: [0, 10, -10, 0]
                    } : { scale: 1, rotate: 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-6xl mb-6 relative z-10"
                  >
                    {feature.icon}
                  </motion.div>
                  <motion.h3
                    whileHover={{ scale: 1.05 }}
                    className="text-2xl font-bold text-slate-900 mb-4 relative z-10 bg-gradient-to-r from-slate-900 to-orange-800 bg-clip-text text-transparent"
                  >
                    {feature.title}
                  </motion.h3>
                  <p className="text-slate-700 leading-relaxed text-lg relative z-10">{feature.description}</p>
                  <motion.div
                    animate={hoveredCard === `feature-${index}` ? { opacity: 1 } : { opacity: 0 }}
                    className="absolute inset-0 bg-gradient-to-br from-yellow-400/10 via-orange-500/10 to-amber-500/10 rounded-3xl"
                  />
                </motion.div>
              </Card3D>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section with Enhanced Animations */}
      <section className="py-24 bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl sm:text-5xl font-extrabold bg-gradient-to-r from-slate-900 via-orange-700 to-amber-800 bg-clip-text text-transparent mb-6">
                Proven Results
              </h2>
              <p className="text-xl sm:text-2xl text-slate-700 font-medium">
                See how Interactive Quizzes transform learning outcomes
              </p>
            </motion.div>

            <div className="space-y-6">
              {benefits.map((benefit, index) => (
                <Card3D key={index}>
                  <motion.div
                    initial={{ opacity: 0, x: -50, rotateY: -10 }}
                    whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.15 }}
                    whileHover={{ 
                      scale: 1.02,
                      x: 10,
                      boxShadow: "0 20px 40px -12px rgba(251, 146, 60, 0.3)"
                    }}
                    className="flex items-start gap-6 p-8 rounded-2xl bg-gradient-to-br from-white via-yellow-50/30 to-orange-50/30 border-2 border-orange-200/50 shadow-lg hover:shadow-xl transition-all relative overflow-hidden group cursor-pointer"
                  >
                    <motion.div
                      whileHover={{ rotate: 360, scale: 1.1 }}
                      className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-yellow-400 via-orange-500 to-amber-500 flex items-center justify-center text-white font-bold text-lg shadow-lg relative z-10"
                    >
                      {index + 1}
                    </motion.div>
                    <motion.p
                      whileHover={{ scale: 1.02 }}
                      className="text-lg sm:text-xl text-slate-700 pt-2 font-medium relative z-10 flex-1"
                    >
                      {benefit}
                    </motion.p>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                      className="absolute -right-10 -top-10 w-32 h-32 bg-gradient-to-br from-orange-200/20 to-yellow-200/20 rounded-full blur-2xl"
                    />
                  </motion.div>
                </Card3D>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced CTA Section */}
      <section className="py-24 bg-gradient-to-r from-yellow-400 via-orange-500 to-amber-500 relative overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute inset-0 bg-gradient-to-r from-yellow-300/50 via-orange-400/50 to-amber-400/50"
        />
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.h2
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white mb-8 drop-shadow-lg"
            >
              Ready to Transform Your Learning?
            </motion.h2>
            <p className="text-xl sm:text-2xl text-white/95 mb-12 font-medium">
              Join thousands of students who are already mastering topics with Interactive Quizzes
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <motion.div
                whileHover={{ scale: 1.05, rotateY: 5 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to="/signup"
                  className="px-10 py-5 bg-white text-orange-600 font-bold rounded-full shadow-2xl hover:shadow-orange-300/50 transition-all text-lg relative overflow-hidden group"
                >
                  <motion.div
                    animate={{ x: ['-100%', '100%'] }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  />
                  <span className="relative z-10">Get Started Free</span>
                </Link>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05, rotateY: -5 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to="/portal"
                  className="px-10 py-5 bg-white/20 backdrop-blur-md text-white font-bold rounded-full border-3 border-white/40 hover:bg-white/30 transition-all text-lg shadow-xl"
                >
                  Sign In
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default InteractiveQuizzesCaseStudy;
