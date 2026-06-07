import React, { useEffect, useState, memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, MapPin, Mail, Phone, Github, Linkedin, Calendar, BookOpen, Award, Users, ArrowLeft, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface Project {
  id: number;
  title: string;
  description: string;
  image_url: string;
  tags: string[];
  demo_link: string;
  code_link: string;
  created_at: string;
}

const Resume = memo(() => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // Memoized formatted projects to prevent re-computation
  const formattedProjects = useMemo(() => {
    return projects.map(project => ({
      ...project,
      formattedDate: new Date(project.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long'
      })
    }));
  }, [projects]);

  useEffect(() => {
    // Immediate scroll to top for better UX
    window.scrollTo(0, 0);
    
    // Start fetching projects immediately
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(6); // Limit to show latest 6 projects

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  // Optimized navigation handler
  const handleBackNavigation = useMemo(() => () => {
    navigate(-1);
  }, [navigate]);

  return (
    <section className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={handleBackNavigation}
          className="mb-8 text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="bg-white/5 rounded-xl p-8 shadow-lg backdrop-blur-sm"
        >
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-center gap-6 mb-8">
            <img
              src="/assets/profile.jpg"
              alt="Md. Daud Ibrahim"
              className="w-32 h-32 rounded-full object-cover border-4 border-blue-500/30 mx-auto md:mx-0"
              onError={(e) => {
                e.currentTarget.src = 'https://via.placeholder.com/128x128/4F46E5/ffffff?text=DI';
              }}
              loading="eager"
            />
            <div className="text-center md:text-left">
              <h1 className="text-3xl md:text-4xl font-bold mb-2">Md. Daud Ibrahim</h1>
              <p className="text-xl text-blue-400 mb-4">Computer Science & Engineering Student</p>
              <div className="flex flex-wrap gap-4 text-gray-400 text-sm mb-4 justify-center md:justify-start">
                <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> Dhaka, Bangladesh</span>
                <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> ur.daudibrahim@gmail.com</span>
                <span className="flex items-center gap-1"><Phone className="w-4 h-4" /> +880 1600004544</span>
              </div>
              <div className="flex gap-4 justify-center md:justify-start">
                <a href="https://github.com/MdDaudIbrahim" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-400 transition-colors">
                  <Github className="w-6 h-6" />
                </a>
                <a href="https://www.linkedin.com/in/mddaudibrahim/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-400 transition-colors">
                  <Linkedin className="w-6 h-6" />
                </a>
              </div>
            </div>
          </div>

          {/* My Journey - Enhanced Design */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Award className="w-6 h-6 text-blue-400" /> 
              My Journey
            </h2>
            
            {/* Journey Timeline */}
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-4 md:left-8 top-8 bottom-0 w-0.5 bg-gradient-to-b from-blue-400 via-purple-400 to-blue-400 opacity-30"></div>
              
              <div className="space-y-8">
                {/* The Beginning */}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6 }}
                  viewport={{ once: true }}
                  className="relative flex gap-6 items-start"
                >
                  <div className="flex-shrink-0 w-8 h-8 md:w-12 md:h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center border-4 border-gray-800 z-10">
                    <BookOpen className="w-4 h-4 md:w-6 md:h-6 text-white" />
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 md:p-6 flex-1 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-300">
                    <h3 className="text-lg md:text-xl font-semibold text-white mb-2 flex items-center gap-2">
                      The Spark of Curiosity
                      <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full">2019</span>
                    </h3>
                    <p className="text-gray-300 leading-relaxed">
                      My journey began with a simple question: <em>"How do websites work?"</em> 
                      This curiosity led me to write my first line of code during high school. 
                      The moment I saw "Hello World" appear on the screen, I knew I had found my passion.
                    </p>
                  </div>
                </motion.div>

                {/* University Life */}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  viewport={{ once: true }}
                  className="relative flex gap-6 items-start"
                >
                  <div className="flex-shrink-0 w-8 h-8 md:w-12 md:h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center border-4 border-gray-800 z-10">
                    <GraduationCap className="w-4 h-4 md:w-6 md:h-6 text-white" />
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 md:p-6 flex-1 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-300">
                    <h3 className="text-lg md:text-xl font-semibold text-white mb-2 flex items-center gap-2">
                      University Adventures
                      <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">2022</span>
                    </h3>
                    <p className="text-gray-300 leading-relaxed">
                      Started my Computer Science & Engineering journey at AIUB. Here, I discovered the vast world of 
                      programming languages, algorithms, and software development. Every semester brought new challenges 
                      and exciting opportunities to grow.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs">Data Structures</span>
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-xs">OOP</span>
                      <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs">Database</span>
                    </div>
                  </div>
                </motion.div>

                {/* Web Development */}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  viewport={{ once: true }}
                  className="relative flex gap-6 items-start"
                >
                  <div className="flex-shrink-0 w-8 h-8 md:w-12 md:h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center border-4 border-gray-800 z-10">
                    <BookOpen className="w-4 h-4 md:w-6 md:h-6 text-white" />
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 md:p-6 flex-1 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-300">
                    <h3 className="text-lg md:text-xl font-semibold text-white mb-2 flex items-center gap-2">
                      Web Development Mastery
                      <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-1 rounded-full">2023</span>
                    </h3>
                    <p className="text-gray-300 leading-relaxed">
                      Dove deep into web technologies, mastering React, Node.js, and modern development practices. 
                      Built my first full-stack applications and discovered the joy of creating digital experiences 
                      that people can interact with and enjoy.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs">React</span>
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-xs">Node.js</span>
                      <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs">JavaScript</span>
                    </div>
                  </div>
                </motion.div>

                {/* AI/ML Exploration */}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  viewport={{ once: true }}
                  className="relative flex gap-6 items-start"
                >
                  <div className="flex-shrink-0 w-8 h-8 md:w-12 md:h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center border-4 border-gray-800 z-10">
                    <Award className="w-4 h-4 md:w-6 md:h-6 text-white" />
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 md:p-6 flex-1 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-300">
                    <h3 className="text-lg md:text-xl font-semibold text-white mb-2 flex items-center gap-2">
                      AI & Machine Learning Explorer
                      <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full">2024</span>
                    </h3>
                    <p className="text-gray-300 leading-relaxed">
                      Currently exploring the fascinating world of Artificial Intelligence and Machine Learning. 
                      Learning Python, data analysis, and understanding how AI can be integrated into web applications 
                      to create smarter, more intuitive user experiences.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className="px-2 py-1 bg-orange-500/20 text-orange-400 rounded-full text-xs">Python</span>
                      <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-xs">Machine Learning</span>
                      <span className="px-2 py-1 bg-pink-500/20 text-pink-400 rounded-full text-xs">Data Science</span>
                    </div>
                  </div>
                </motion.div>

                {/* Current Status */}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  viewport={{ once: true }}
                  className="relative flex gap-6 items-start"
                >
                  <div className="flex-shrink-0 w-8 h-8 md:w-12 md:h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center border-4 border-gray-800 z-10 animate-pulse">
                    <Users className="w-4 h-4 md:w-6 md:h-6 text-white" />
                  </div>
                  <div className="bg-gradient-to-r from-white/5 to-blue-500/5 rounded-xl p-4 md:p-6 flex-1 backdrop-blur-sm border border-blue-500/20 hover:border-blue-400/30 transition-all duration-300">
                    <h3 className="text-lg md:text-xl font-semibold text-white mb-2 flex items-center gap-2">
                      The Journey Continues
                      <span className="text-xs bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded-full animate-pulse">Now</span>
                    </h3>
                    <p className="text-gray-300 leading-relaxed">
                      Today, I'm a passionate full-stack developer with a strong focus on Artificial Intelligence. I love building innovative web applications that integrate intelligent features to solve real-world problems. I'm constantly learning, sharing insights on my tech blog, and developing impactful projects. The journey has just begun — and the future is intelligent! 🚀
                    </p>
                    <div className="mt-4 p-3 bg-blue-500/10 rounded-lg border-l-4 border-blue-400">
                      <p className="text-blue-400 text-sm italic">
                        "Every line of code is a step forward in my journey of continuous learning and growth."
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Statistics */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              viewport={{ once: true }}
              className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl p-4 text-center border border-blue-500/20">
                <div className="text-2xl font-bold text-blue-400">5+</div>
                <div className="text-gray-400 text-sm">Years of Learning</div>
              </div>
              <div className="bg-gradient-to-br from-green-500/20 to-blue-500/20 rounded-xl p-4 text-center border border-green-500/20">
                <div className="text-2xl font-bold text-green-400">10+</div>
                <div className="text-gray-400 text-sm">Projects Built</div>
              </div>
              <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-4 text-center border border-purple-500/20">
                <div className="text-2xl font-bold text-purple-400">15+</div>
                <div className="text-gray-400 text-sm">Technologies</div>
              </div>
              <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-xl p-4 text-center border border-orange-500/20">
                <div className="text-2xl font-bold text-orange-400">∞</div>
                <div className="text-gray-400 text-sm">Passion Level</div>
              </div>
            </motion.div>
          </div>

          {/* Education */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <GraduationCap className="w-6 h-6 text-blue-400" /> 
              Education
            </h2>
            <div className="space-y-6">
              <div className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center gap-2 text-lg font-semibold text-white mb-1">
                  American International University-Bangladesh (AIUB)
                </div>
                <div className="flex items-center gap-2 text-blue-400 text-sm mb-2">
                  <Calendar className="w-4 h-4" /> 2022 - Present
                </div>
                <div className="text-gray-300 text-sm">Bachelor of Science (BSc) in Computer Science & Engineering</div>
                <div className="text-gray-400 text-xs mt-1">408/1, Kura-toli, Khilkhet, Dhaka, Bangladesh</div>
              </div>

              <div className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center gap-2 text-lg font-semibold text-white mb-1">
                  Giasuddin Islamic Model College, Narayangonj
                </div>
                <div className="flex items-center gap-2 text-blue-400 text-sm mb-2">
                  <Calendar className="w-4 h-4" /> 2019 - 2021
                </div>
                <div className="text-gray-300 text-sm">Higher Secondary Certificate (HSC)</div>
                <div className="text-gray-400 text-xs mt-1">GPA: 5.00</div>
              </div>

              <div className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center gap-2 text-lg font-semibold text-white mb-1">
                  Siddhirganj Reboti Mohan Pilot School and College, Narayangonj
                </div>
                <div className="flex items-center gap-2 text-blue-400 text-sm mb-2">
                  <Calendar className="w-4 h-4" /> 2011 - 2019
                </div>
                <div className="text-gray-300 text-sm">Secondary School Certificate (SSC)</div>
                {/* <div className="text-gray-400 text-xs mt-1">GPA: 4.83</div> */}
              </div>
            </div>
          </div>

          {/* Skills & Technologies */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-blue-400" /> 
              Skills & Technologies
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Frontend Development</h3>
                <div className="flex flex-wrap gap-2">
                  {['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Tailwind CSS'].map((skill) => (
                    <span key={skill} className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Backend & Database</h3>
                <div className="flex flex-wrap gap-2">
                  {['Node.js', 'Supabase', 'PostgreSQL', 'API Development'].map((skill) => (
                    <span key={skill} className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Programming Languages</h3>
                <div className="flex flex-wrap gap-2">
                  {['C++', 'Java', 'Python', 'JavaScript'].map((skill) => (
                    <span key={skill} className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Emerging Technologies</h3>
                <div className="flex flex-wrap gap-2">
                  {['Machine Learning', 'AI', 'Cybersecurity', 'Data Analysis'].map((skill) => (
                    <span key={skill} className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Experience & Projects */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Award className="w-6 h-6 text-blue-400" /> 
              Experience & Projects
            </h2>
            <div className="space-y-4">
              {/* Job Experience */}
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-2">IT Department Intern</h3>
                <p className="text-gray-300 text-sm mb-2">Dada Trading House (Official Distributor of Robi Axiata Limited)</p>
                <p className="text-gray-400 text-sm">
                  Gained hands-on experience in IT operations, system maintenance, and technical support. 
                  Worked with telecommunications infrastructure and assisted in network management for Robi Axiata Limited's distribution operations.
                </p>
              </div>

              {/* Portfolio Website - Always shown first */}
              <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-2">Portfolio Website Development</h3>
                <p className="text-gray-300 text-sm mb-2">Personal Project | 2024</p>
                <p className="text-gray-400 text-sm">
                  Developed a comprehensive portfolio website using React, TypeScript, and Tailwind CSS. 
                  Features include dynamic project showcase, blog management system, and admin panel with Supabase backend.
                </p>
              </div>

              {/* Optimized Dynamic Projects from Database */}
              {loading ? (
                <div className="bg-white/5 rounded-lg p-4">
                  <div className="animate-pulse">
                    <div className="h-4 bg-white/10 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-white/10 rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-white/10 rounded w-full"></div>
                  </div>
                </div>
              ) : (
                formattedProjects.map((project) => (
                  <div key={project.id} className="bg-white/5 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white mb-1">{project.title}</h3>
                        <p className="text-gray-300 text-sm mb-2">
                          Project | {project.formattedDate}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        {project.demo_link && (
                          <a
                            href={project.demo_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:text-blue-300 transition-colors"
                            title="View Demo"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        {project.code_link && (
                          <a
                            href={project.code_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:text-blue-300 transition-colors"
                            title="View Code"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm mb-3">{project.description}</p>
                    {project.tags && project.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}

              {/* Web Development Projects - Always shown last */}
              {/* <div className="bg-white/5 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-white mb-2">Web Development Projects</h3>
                <p className="text-gray-300 text-sm mb-2">Academic & Personal | 2021 - Present</p>
                <p className="text-gray-400 text-sm">
                  Created multiple web applications focusing on user experience and modern web technologies. 
                  Gained experience in full-stack development, responsive design, and database management.
                </p>
              </div> */}
            </div>
          </div>

          {/* Extracurricular Activities */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-400" /> 
              Extracurricular & Leadership
            </h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2"></div>
                <p className="text-gray-300">
                    Active Member of Engineering Students Association of Bangladesh (ESAB AIUB)</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2"></div>
                <p className="text-gray-300">
                    Active Member of Institute of Electrical and Electronics Engineers (IEEE)</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2"></div>
                <p className="text-gray-300">Volunteer at various tech events and workshops</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2"></div>
                <p className="text-gray-300">Participated in inter-university programming contests</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2"></div>
                <p className="text-gray-300">Tech blog writer sharing programming insights and tutorials</p>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="border-t border-white/10 pt-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Mail className="w-6 h-6 text-blue-400" /> 
              Contact Information
            </h2>
            <div className="grid md:grid-cols-2 gap-4 text-gray-300">
              <a href="mailto:ur.daudibrahim@gmail.com" className="hover:text-blue-400 flex items-center gap-2 transition-colors">
                <Mail className="w-4 h-4" /> ur.daudibrahim@gmail.com
              </a>
              <a href="tel:+8801600004544" className="hover:text-blue-400 flex items-center gap-2 transition-colors">
                <Phone className="w-4 h-4" /> +880 1600-004544
              </a>
              <a href="https://www.linkedin.com/in/mddaudibrahim/" target="_blank" rel="noopener noreferrer" className="hover:text-blue-400 flex items-center gap-2 transition-colors">
                <Linkedin className="w-4 h-4" /> LinkedIn Profile
              </a>
              <a href="https://github.com/MdDaudIbrahim" target="_blank" rel="noopener noreferrer" className="hover:text-blue-400 flex items-center gap-2 transition-colors">
                <Github className="w-4 h-4" /> GitHub Profile
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
});

Resume.displayName = 'Resume';

export default Resume;
