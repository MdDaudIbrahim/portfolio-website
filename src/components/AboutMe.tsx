import React, { memo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Download, Code, Database, Shield, Brain } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AboutMe = memo(() => {
  const navigate = useNavigate();

  const navigateToResume = useCallback(() => {
    navigate('/resume');
  }, [navigate]);

  const skillsData = [
    { 
      name: 'Frontend Development', 
      percentage: 80, 
      icon: Code,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-500/20'
    },
    { 
      name: 'AI & Machine Learning', 
      percentage: 45, 
      icon: Brain,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-500/20'
    },
    { 
      name: 'Backend Development', 
      percentage: 70, 
      icon: Database,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-500/20'
    },
    { 
      name: 'Cybersecurity', 
      percentage: 78, 
      icon: Shield,
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-500/20'
    }
  ];

  const statsData = [
    { value: '4+', label: 'Years Learning', icon: '⚡' },
    { value: '4+', label: 'Projects', icon: '🚀' },
    { value: '5+', label: 'Certifications', icon: '🏆' }
  ];

  return (
    <section id="about" className="py-16 px-4 bg-gradient-to-b from-gray-800 to-gray-900 text-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            About Daud Ibrahim
          </h2>
          <p className="text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Passionate learner and continuously growing Full Stack Developer creating innovative solutions and exploring the exciting world of AI & Machine Learning.
          </p>
        </motion.div>

        {/* Main Content Layout */}
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-start">
          {/* Left Side - Technical Expertise */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h3 className="text-2xl md:text-3xl font-bold text-white mb-6">
              Technical Expertise
            </h3>
            
            <div className="space-y-6">
              {skillsData.map((skill, index) => (
                <motion.div
                  key={skill.name}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${skill.bgColor} border border-white/10`}>
                      <skill.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-gray-200 font-medium">{skill.name}</span>
                        <span className="text-blue-400 font-bold">{skill.percentage}%</span>
                      </div>
                      <div className="relative h-2.5 bg-gray-700 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${skill.percentage}%` }}
                          transition={{ duration: 1.5, delay: 0.5 + index * 0.1, ease: "easeOut" }}
                          viewport={{ once: true }}
                          className={`absolute top-0 left-0 h-full bg-gradient-to-r ${skill.color} rounded-full shadow-lg`}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right Side - Stats and Journey */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            {/* Stats Grid - 3 items in single row */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {statsData.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.6 + index * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-white/5 backdrop-blur-sm rounded-xl p-4 text-center border border-white/10 hover:bg-white/10 transition-colors group"
                >
                  <div className="text-2xl mb-1">{stat.icon}</div>
                  <div className="text-2xl md:text-3xl font-bold text-blue-400 mb-1 group-hover:scale-110 transition-transform">
                    {stat.value}
                  </div>
                  <div className="text-gray-400 text-xs leading-tight">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* My Learning Journey - Compact */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-blue-500/10 rounded-xl p-6 border border-white/10 backdrop-blur-sm"
            >
              <h3 className="text-xl md:text-2xl font-bold text-white mb-4">
                My Learning Journey
              </h3>
              
              <div className="text-gray-300 leading-relaxed text-sm md:text-base mb-6">
                <p>
                  I'm <span className="text-white font-semibold">Daud Ibrahim</span>, a passionate Full Stack Developer from <span className="text-blue-400 font-semibold">Dhaka, Bangladesh</span>. Constantly growing in <span className="text-green-400 font-semibold">React.js, Node.js, Python</span>, and <span className="text-purple-400 font-semibold">AI/ML</span>.
                </p>
                
                <p className="mt-3">
                  Building innovative digital solutions that make a real impact through creative problem-solving.
                </p>
              </div>
              
              <motion.button 
                onClick={navigateToResume}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="group relative px-6 py-3 rounded-xl flex items-center gap-2 transition-all overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-xl hover:shadow-blue-500/30 font-semibold"
              >
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <Download className="w-4 h-4 relative group-hover:animate-bounce" />
                <span className="relative">View My Journey</span>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400/30 to-purple-400/30 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
});

AboutMe.displayName = 'AboutMe';

export default AboutMe;
