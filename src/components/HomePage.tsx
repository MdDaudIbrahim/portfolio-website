import React, { memo, useCallback, useMemo, useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Download, Mail, Github, Linkedin, Twitter, Code2, Boxes, Shield, Facebook, ArrowDown, Sparkles, Play, Star, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import TypewriterText from './TypewriterText';
import ParticlesBackground from './ParticlesBackground';
import AboutMe from './AboutMe';
import Projects from './Projects';
import Blog from './Blog';
import Contact from './Contact';
import Footer from './Footer';

const HomePage = memo(() => {
  const navigate = useNavigate();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 300], [0, -50]);
  const y2 = useTransform(scrollY, [0, 300], [0, -100]);

  const roles = useMemo(() => [
    'Full Stack Developer',
    'AI/ML Learner', 
    'Cybersecurity Expert',
    'Problem Solver'
  ], []);

  const socialLinks = useMemo(() => [
    { Icon: Github, href: 'https://github.com/MdDaudIbrahim', label: 'GitHub', color: 'hover:text-gray-300', bgColor: 'hover:bg-gray-800/20' },
    { Icon: Linkedin, href: 'https://www.linkedin.com/in/mddaudibrahim/', label: 'LinkedIn', color: 'hover:text-blue-400', bgColor: 'hover:bg-blue-600/20' },
    { Icon: Facebook, href: 'https://www.facebook.com/md.daud05', label: 'Facebook', color: 'hover:text-blue-500', bgColor: 'hover:bg-blue-700/20' },
    { Icon: Twitter, href: 'https://x.com/Daud_1brahim', label: 'Twitter', color: 'hover:text-gray-300', bgColor: 'hover:bg-gray-800/20' }
  ], []);

  const scrollToContact = useCallback(() => {
    const element = document.getElementById('contact');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const scrollToAbout = useCallback(() => {
    const element = document.getElementById('about');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const navigateToResume = useCallback(() => {
    navigate('/resume');
  }, [navigate]);

  const handleMouseMove = useCallback((e) => {
    setMousePosition({ x: e.clientX, y: e.clientY });
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

  return (
    <>
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="relative min-h-screen flex items-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white px-4 pt-8 sm:pt-12 lg:pt-0 overflow-hidden"
      >
        <ParticlesBackground />

        {/* Enhanced Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Animated gradient orbs */}
          <motion.div 
            style={{ x: y1, y: y2 }}
            className="absolute w-[800px] h-[800px] -top-40 -right-40 rounded-full bg-gradient-to-br from-blue-500/30 via-purple-500/20 to-transparent blur-3xl opacity-60"
          />
          <motion.div 
            style={{ x: y2, y: y1 }}
            className="absolute w-[700px] h-[700px] -bottom-40 -left-40 rounded-full bg-gradient-to-tr from-purple-500/30 via-blue-500/20 to-transparent blur-3xl opacity-50"
          />
          <motion.div 
            style={{ x: mousePosition.x * 0.03, y: mousePosition.y * 0.03 }}
            className="absolute w-[600px] h-[600px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-blue-500/10 blur-3xl opacity-40"
          />

          {/* Enhanced floating geometric shapes */}
          <motion.div
            animate={{ 
              rotate: 360,
              scale: [1, 1.2, 1],
            }}
            transition={{ 
              rotate: { duration: 25, repeat: Infinity, ease: "linear" },
              scale: { duration: 4, repeat: Infinity, ease: "easeInOut" }
            }}
            className="absolute top-20 left-20 w-12 h-12 border-2 border-blue-400/40 rounded-xl hidden lg:block"
          />
          <motion.div
            animate={{ 
              rotate: -360,
              y: [0, -30, 0],
            }}
            transition={{ 
              rotate: { duration: 20, repeat: Infinity, ease: "linear" },
              y: { duration: 4, repeat: Infinity, ease: "easeInOut" }
            }}
            className="absolute top-32 right-32 w-8 h-8 bg-purple-400/30 rounded-full hidden lg:block"
          />
          <motion.div
            animate={{ 
              rotate: 180,
              x: [0, 20, 0],
            }}
            transition={{ 
              rotate: { duration: 15, repeat: Infinity, ease: "linear" },
              x: { duration: 5, repeat: Infinity, ease: "easeInOut" }
            }}
            className="absolute bottom-40 left-1/4 w-6 h-6 border-2 border-purple-400/50 rotate-45 hidden lg:block"
          />
          
          {/* Additional desktop elements */}
          <motion.div
            animate={{ 
              scale: [1, 1.3, 1],
              opacity: [0.3, 0.7, 0.3]
            }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/4 right-20 w-4 h-4 bg-blue-400/40 rounded-full hidden xl:block"
          />
          <motion.div
            animate={{ 
              rotate: 360,
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              rotate: { duration: 30, repeat: Infinity, ease: "linear" },
              scale: { duration: 8, repeat: Infinity, ease: "easeInOut" }
            }}
            className="absolute bottom-1/4 right-1/3 w-10 h-10 border border-purple-400/30 rounded-lg hidden xl:block"
          />
        </div>

        {/* Enhanced grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:6rem_6rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_50%,#000_70%,transparent_100%)] opacity-20" />

        <div className="z-10 w-full max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 xl:gap-20 items-center">
            {/* Enhanced Left side content */}
            <motion.div
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
              className="flex flex-col order-2 lg:order-1 text-center lg:text-left space-y-3 sm:space-y-4 lg:space-y-6"
            >
              {/* Welcome Badge - Mobile Only - Lifted */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full text-sm text-blue-400 w-fit mx-auto shadow-lg mt-4 sm:mt-6"
              >
                <Sparkles className="w-4 h-4" />
                <span className="font-medium">Welcome to my digital space</span>
              </motion.div>

              {/* Enhanced Name Section - SEO Optimized - Lifted */}
              <div className="space-y-2 sm:space-y-3 lg:space-y-4">
                <motion.h1 
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.8 }}
                  className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl 2xl:text-7xl font-bold leading-tight"
                >
                  <span className="block text-gray-100">Hi, I'm</span>
                  <span className="block bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 bg-300% animate-gradient">
                    Daud Ibrahim
                  </span>
                </motion.h1>

                {/* SEO-Optimized TypeWriter with keywords */}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="relative"
                >
                  <h2 className="text-lg sm:text-xl md:text-2xl lg:text-2xl xl:text-3xl h-7 sm:h-8 lg:h-12 xl:h-14 text-gray-300 font-medium">
                    <TypewriterText texts={roles} />
                  </h2>
                  <div className="absolute -inset-2 lg:-inset-3 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl blur-xl opacity-60" />
                </motion.div>
              </div>

              {/* Mobile Image with enhanced styling - Lifted */}
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.9, duration: 0.6 }}
                className="block lg:hidden pt-2 sm:pt-4"
              >
                <div className="flex justify-center">
                  <div className="relative group">
                    <div className="absolute -inset-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-xl opacity-70 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="relative w-[240px] h-[240px] sm:w-[280px] sm:h-[280px] overflow-hidden rounded-full border-4 border-white/10 shadow-2xl backdrop-blur-sm">
                      <img
                        src="/assets/profile.jpg"
                        alt="Daud Ibrahim - Passionate Full Stack Developer, Continuously Learning React.js, Node.js, AI/ML, and Cybersecurity"
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                        loading="eager"
                        width="280"
                        height="280"
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-gray-900/30" />
                    </div>
                    {/* Enhanced floating status indicator */}
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 w-8 h-8 sm:w-10 sm:h-10 bg-green-500 rounded-full border-4 border-gray-900 shadow-xl flex items-center justify-center"
                      title="Available for work"
                    >
                      <div className="w-3 h-3 sm:w-4 sm:h-4 bg-green-400 rounded-full animate-pulse" />
                    </motion.div>
                  </div>
                </div>
              </motion.div>

              {/* SEO-Enhanced Description with keyword optimization */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.0 }}
                className="space-y-2 sm:space-y-3 lg:space-y-4"
              >
              <h3 className="text-sm sm:text-base md:text-lg lg:text-lg xl:text-xl max-w-lg mx-auto lg:mx-0 leading-relaxed">
                Crafting <span className="text-purple-400 font-semibold">innovative digital solutions</span> through coding, with a passion for <span className="text-green-400 font-semibold">AI, ML</span>, and Cybersecurity in <span className="text-blue-400 font-semibold">Dhaka, Bangladesh</span>.
              </h3>

                {/* Enhanced feature highlights with learning focus */}
                <div className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm xl:text-base text-gray-400">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <span>Continuous Learner</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-blue-400" />
                    <span>Innovation Focused</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-green-400" />
                    <span>AI/ML Explorer</span>
                  </div>
                </div>
              </motion.div>

              {/* Enhanced Buttons - Optimized Sizing - Lifted */}
              <motion.div 
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.1 }}
                className="flex flex-col sm:flex-row gap-3 lg:gap-4 justify-center lg:justify-start max-w-sm sm:max-w-none mx-auto lg:mx-0 pt-2 sm:pt-4"
              >
                <motion.button 
                  onClick={scrollToContact}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative px-6 py-3 lg:px-7 lg:py-3 xl:px-8 xl:py-4 rounded-xl flex items-center gap-3 transition-all overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-xl hover:shadow-blue-500/30 justify-center font-semibold text-sm lg:text-base"
                >
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <Mail className="w-4 h-4 lg:w-5 lg:h-5 relative group-hover:animate-pulse" />
                  <span className="relative">Let's Connect</span>
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400/30 to-purple-400/30 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.button>
                
                <motion.button 
                  onClick={scrollToAbout}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative px-6 py-3 lg:px-7 lg:py-3 xl:px-8 xl:py-4 rounded-xl flex items-center gap-3 transition-all overflow-hidden backdrop-blur-sm border-2 border-white/20 hover:border-white/40 hover:bg-white/10 justify-center font-semibold text-sm lg:text-base"
                >
                  <ArrowDown className="w-4 h-4 lg:w-5 lg:h-5 group-hover:animate-bounce" />
                  <span>Learn More</span>
                </motion.button>
              </motion.div>

              {/* Enhanced Social Links - Optimized Sizing - Lifted */}
              <motion.div 
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="flex gap-3 lg:gap-4 justify-center lg:justify-start pt-1 sm:pt-2 flex-wrap"
              >
                {socialLinks.map(({ Icon, href, label, color, bgColor }, index) => (
                  <motion.a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 1.3 + index * 0.1, type: "spring", stiffness: 200 }}
                    whileHover={{ 
                      scale: 1.15, 
                      rotate: 5,
                      y: -5
                    }}
                    whileTap={{ scale: 0.95 }}
                    className={`group relative p-3 lg:p-3 xl:p-4 text-gray-400 ${color} transition-all duration-300`}
                    aria-label={label}
                  >
                    <Icon className="w-5 h-5 lg:w-6 lg:h-6 relative z-10" />
                    
                    {/* Enhanced Tooltip for Desktop */}
                    <div className="absolute -top-10 lg:-top-12 left-1/2 -translate-x-1/2 px-3 py-1 lg:px-3 lg:py-2 bg-gray-900 text-white text-xs lg:text-sm rounded-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20 shadow-xl border border-white/10">
                      {label}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                    </div>
                  </motion.a>
                ))}
              </motion.div>

            </motion.div>

            {/* Enhanced Desktop Image - SEO Optimized */}
            <motion.div
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
              className="hidden lg:flex order-1 lg:order-2 justify-center xl:justify-end"
            >
              <div className="relative group">
                {/* Enhanced background glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-blue-500/30 rounded-full blur-3xl scale-110 opacity-40 group-hover:opacity-60 transition-opacity duration-700" />
                
                <motion.div
                  initial={{ scale: 0, rotateY: 45 }}
                  animate={{ scale: 1, rotateY: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.6 }}
                  className="relative"
                >
                  <div className="relative w-[280px] h-[280px] lg:w-[320px] lg:h-[320px] xl:w-[380px] xl:h-[380px] 2xl:w-[420px] 2xl:h-[420px] overflow-hidden rounded-full border-4 border-white/10 shadow-2xl group-hover:scale-105 transition-transform duration-700 backdrop-blur-sm">
                    <img
                      src="/assets/profile.jpg"
                      alt="Daud Ibrahim - Passionate Full Stack Developer, Learning and Growing in React.js, Node.js, AI/ML, and Modern Web Technologies"
                      className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-700"
                      loading="eager"
                      width="420"
                      height="420"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-gray-900/40" />
                    
                    {/* Enhanced animated ring */}
                    <div className="absolute inset-0 rounded-full border-4 border-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500" 
                         style={{ background: 'conic-gradient(from 0deg, #3b82f6, #8b5cf6, #3b82f6)', WebkitMask: 'radial-gradient(circle, transparent 155px, black 159px)' }} />
                  </div>
                  
                  {/* Enhanced floating badge */}
                  <motion.div
                    animate={{
                      rotate: 360,
                      scale: [1, 1.1, 1],
                    }}
                    transition={{
                      rotate: { duration: 25, repeat: Infinity, ease: "linear" },
                      scale: { duration: 4, repeat: Infinity, ease: "easeInOut" }
                    }}
                    className="absolute -bottom-3 -right-3 lg:-bottom-4 lg:-right-4 xl:-bottom-5 xl:-right-5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full p-3 lg:p-4 shadow-2xl border-4 border-gray-900 group-hover:shadow-3xl transition-shadow"
                  >
                    <code className="text-xs lg:text-sm font-mono font-bold text-white">{'<dev/>'}</code>
                  </motion.div>

                  {/* Enhanced status indicator */}
                  <motion.div
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute top-4 right-4 xl:top-6 xl:right-6 w-3 h-3 xl:w-4 xl:h-4 bg-green-500 rounded-full border-3 border-gray-900 shadow-xl flex items-center justify-center"
                  >
                    <div className="w-1 h-1 xl:w-1.5 xl:h-1.5 bg-green-400 rounded-full animate-pulse" />
                  </motion.div>

                  {/* Enhanced floating tech icons */}
                  <motion.div
                    animate={{ 
                      y: [0, -15, 0],
                      rotate: [0, 10, 0]
                    }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -top-3 -left-3 xl:-top-4 xl:-left-4 p-2.5 xl:p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 shadow-xl"
                  >
                    <Code2 className="w-4 h-4 xl:w-5 xl:h-5 text-blue-400" />
                  </motion.div>
                  
                  <motion.div
                    animate={{ 
                      y: [0, 15, 0],
                      rotate: [0, -10, 0]
                    }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="absolute top-1/2 -right-4 xl:-right-6 p-2.5 xl:p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 shadow-xl"
                  >
                    <Shield className="w-4 h-4 xl:w-5 xl:h-5 text-green-400" />
                  </motion.div>

                  {/* Additional floating element for larger screens */}
                  <motion.div
                    animate={{ 
                      x: [0, 10, 0],
                      y: [0, -10, 0],
                      rotate: [0, 5, 0]
                    }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                    className="absolute bottom-1/4 -left-4 xl:-left-6 p-2 xl:p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg hidden xl:block"
                  >
                    <Boxes className="w-3 h-3 xl:w-4 xl:h-4 text-purple-400" />
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Enhanced scroll indicator - Desktop Only */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5 }}
          className="hidden lg:flex absolute bottom-6 lg:bottom-8 left-1/2 transform -translate-x-1/2 flex-col items-center gap-2 lg:gap-3 cursor-pointer group"
          onClick={scrollToAbout}
        >
          <span className="text-xs lg:text-sm text-gray-400 font-medium group-hover:text-gray-300 transition-colors">Scroll to explore</span>
          <motion.div 
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="relative w-5 h-8 lg:w-6 lg:h-10 border-2 border-white/30 rounded-full flex justify-center hover:border-white/50 transition-colors group-hover:border-blue-400/50"
          >
            <motion.div 
              animate={{ y: [0, 10, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-1 h-2 lg:w-1.5 lg:h-3 bg-white/50 rounded-full mt-2 lg:mt-3 group-hover:bg-blue-400/70"
            />
            <div className="absolute -inset-3 bg-white/5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </motion.div>
        </motion.div>
      </motion.section>

      {/* Other sections */}
      <AboutMe />
      <Projects />
      <Blog />
      <Contact />
      <Footer />
    </>
  );
});

HomePage.displayName = 'HomePage';

export default HomePage;
