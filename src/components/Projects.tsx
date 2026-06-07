import React, { useEffect, useState, memo, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Github, ExternalLink, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

interface Project {
  id: number;
  title: string;
  description: string;
  image_url: string;
  tags: string[];
  demo_link: string;
  code_link: string;
}

// Memoized ProjectCard Component
const ProjectCard = memo(({ project, index }) => {
  const handleImageError = useCallback((e) => {
    const target = e.currentTarget;
    // Try different fallback strategies
    if (target.src.includes('images.unsplash.com') && !target.src.includes('photo-')) {
      // Fix Unsplash URLs missing photo- prefix
      const match = target.src.match(/images\.unsplash\.com\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        const photoId = match[1].split('?')[0];
        target.src = `https://images.unsplash.com/photo-${photoId}?w=600&h=400&fit=crop&crop=center`;
        return;
      }
    }
    
    if (target.src.includes('picsum.photos')) {
      target.src = 'https://via.placeholder.com/600x400/4F46E5/ffffff?text=Project+Image';
    } else if (!target.src.includes('via.placeholder.com')) {
      target.src = `https://picsum.photos/600/400?random=${project.id}`;
    }
  }, [project.id]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="bg-white/5 backdrop-blur-sm rounded-xl overflow-hidden group hover:bg-white/10 transition-colors m-2"
    >
      <div className="relative h-48 md:h-52 lg:h-56 overflow-hidden">
        <img
          src={project.image_url || `https://picsum.photos/600/400?random=${project.id}`}
          alt={project.title}
          className="w-full h-full object-cover"
          onError={handleImageError}
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
      </div>
      
      <div className="p-3 md:p-4 lg:p-6">
        <h3 className="text-base md:text-lg lg:text-xl font-bold text-white mb-2 line-clamp-1">{project.title}</h3>
        <p className="text-gray-300 mb-3 md:mb-4 line-clamp-2 text-xs md:text-sm lg:text-base leading-relaxed">{project.description}</p>
        
        <div className="flex flex-wrap gap-1 md:gap-2 mb-3 md:mb-4">
          {project.tags?.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 md:px-3 md:py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs"
            >
              {tag}
            </span>
          ))}
          {project.tags?.length > 3 && (
            <span className="px-2 py-1 md:px-3 md:py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs">
              +{project.tags.length - 3}
            </span>
          )}
        </div>

        <div className="flex gap-3 md:gap-4">
          {project.demo_link && (
            <a
              href={project.demo_link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 md:gap-2 text-white hover:text-blue-400 transition-colors text-xs md:text-sm lg:text-base"
            >
              <ExternalLink className="w-3 h-3 md:w-4 md:h-4" />
              Demo
            </a>
          )}
          {project.code_link && (
            <a
              href={project.code_link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 md:gap-2 text-white hover:text-blue-400 transition-colors text-xs md:text-sm lg:text-base"
            >
              <Github className="w-3 h-3 md:w-4 md:h-4" />
              Code
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
});

ProjectCard.displayName = 'ProjectCard';

const Projects = memo(() => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);

  // Update window width on resize
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Responsive projects to show - now watches windowWidth
  const projectsToShow = useMemo(() => {
    if (windowWidth < 768) return 1;  // Mobile: 1 project
    if (windowWidth < 1024) return 2; // Tablet: 2 projects
    return 3;                         // Desktop: 3 projects
  }, [windowWidth]);

  const isMobile = useMemo(() => {
    return windowWidth < 768;
  }, [windowWidth]);

  // Touch handling for mobile swipe
  const minSwipeDistance = 50;

  const onTouchStart = useCallback((e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  }, []);

  const onTouchMove = useCallback((e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  }, []);

  const onTouchEnd = useCallback(() => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      handleNext();
    } else if (isRightSwipe) {
      handlePrevious();
    }
  }, [touchStart, touchEnd]);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(12); // Limit for better performance

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Auto slide - longer interval on mobile for better UX
    if (projects.length <= projectsToShow) return;

    const interval = setInterval(() => {
      setCurrentIndex((current) => 
        current + projectsToShow >= projects.length ? 0 : current + 1
      );
    }, isMobile ? 7000 : 5000);

    return () => clearInterval(interval);
  }, [projects.length, projectsToShow, isMobile]);

  const handlePrevious = useCallback(() => {
    setCurrentIndex((current) => 
      current === 0 ? Math.max(0, projects.length - projectsToShow) : current - 1
    );
  }, [projects.length, projectsToShow]);

  const handleNext = useCallback(() => {
    setCurrentIndex((current) => 
      current + projectsToShow >= projects.length ? 0 : current + 1
    );
  }, [projects.length, projectsToShow]);

  const navigateToLogin = useCallback(() => navigate('/login'), [navigate]);
  const navigateToProjects = useCallback(() => navigate('/projects'), [navigate]);

  if (loading) {
    return (
      <section className="py-20 px-4 bg-gradient-to-b from-gray-900 to-gray-800" id="projects">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-gray-900 to-gray-800" id="projects">
      {/* Enhanced minimalist background for desktop */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-[400px] h-[400px] -top-20 -right-20 rounded-full bg-blue-500/5 blur-3xl hidden lg:block" />
        <div className="absolute w-[350px] h-[350px] -bottom-20 -left-20 rounded-full bg-purple-500/5 blur-3xl hidden lg:block" />
        
        {/* Subtle grid pattern for desktop only */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:6rem_6rem] [mask-image:radial-gradient(ellipse_70%_50%_at_50%_50%,#000_60%,transparent_100%)] opacity-10 hidden lg:block" />
      </div>

      <div className="max-w-6xl mx-auto relative">
        {/* Enhanced minimalist header - Desktop only improvements */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-16 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="flex flex-col lg:flex-row lg:items-center lg:gap-6"
          >
            {/* Clean title with subtle icon for desktop */}
            <div className="flex items-center gap-3 lg:gap-4">
              <div className="hidden lg:flex w-10 h-10 xl:w-12 xl:h-12 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl items-center justify-center border border-white/10">
                <svg className="w-5 h-5 xl:w-6 xl:h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h2 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Featured Projects
              </h2>
            </div>
            
            {/* Minimalist subtitle for desktop */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
              className="hidden lg:block text-gray-400 text-base xl:text-lg mt-2 lg:mt-0 max-w-sm"
            >
              Latest work and technical showcases
            </motion.p>
          </motion.div>
          
          {/* Desktop buttons - hidden on mobile */}
          <div className="hidden sm:flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={navigateToProjects}
              className="group flex items-center gap-2 px-4 py-2 lg:px-5 lg:py-2.5 bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-400 rounded-xl hover:from-blue-500/30 hover:to-purple-500/30 transition-all duration-300 text-sm md:text-base justify-center border border-blue-500/20 hover:border-blue-400/30 backdrop-blur-sm font-medium"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4 lg:w-4 lg:h-4 group-hover:translate-x-0.5 transition-transform duration-300" />
            </motion.button>
          </div>
        </div>

        {/* Projects slider with enhanced desktop styling */}
        {projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 lg:py-20"
          >
            <div className="w-16 h-16 lg:w-18 lg:h-18 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 lg:mb-6 border border-blue-500/20">
              <svg className="w-8 h-8 lg:w-9 lg:h-9 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <p className="text-gray-400 text-lg lg:text-xl">No projects available yet.</p>
            <p className="text-gray-500 text-sm lg:text-base mt-2">Check back soon for exciting new projects!</p>
          </motion.div>
        ) : (
          <div className="relative">
            <div 
              className="overflow-hidden rounded-xl lg:rounded-2xl"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              <motion.div 
                className="flex transition-all duration-500 gap-4 md:gap-6 lg:gap-8 p-1 lg:p-2"
                style={{ 
                  transform: `translateX(-${currentIndex * (100 / projectsToShow)}%)`,
                  width: `${Math.ceil(projects.length / projectsToShow) * 100}%`
                }}
              >
                {projects.map((project, index) => (
                  <div
                    key={project.id}
                    className="flex-shrink-0"
                    style={{ width: `${100 / projectsToShow}%` }}
                  >
                    <ProjectCard project={project} index={index} />
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Enhanced minimalist navigation for desktop */}
            {projects.length > projectsToShow && (
              <>
                <motion.button
                  whileHover={{ scale: 1.05, x: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handlePrevious}
                  className="hidden lg:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 xl:-translate-x-6 w-10 h-10 xl:w-12 xl:h-12 bg-white/5 backdrop-blur-md rounded-xl text-blue-400 hover:bg-white/10 hover:text-blue-300 transition-all duration-300 items-center justify-center border border-white/10 hover:border-white/20 shadow-sm hover:shadow-md group"
                  aria-label="Previous projects"
                >
                  <ChevronLeft className="w-5 h-5 xl:w-6 xl:h-6 group-hover:-translate-x-0.5 transition-transform" />
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05, x: 2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleNext}
                  className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 xl:translate-x-6 w-10 h-10 xl:w-12 xl:h-12 bg-white/5 backdrop-blur-md rounded-xl text-blue-400 hover:bg-white/10 hover:text-blue-300 transition-all duration-300 items-center justify-center border border-white/10 hover:border-white/20 shadow-sm hover:shadow-md group"
                  aria-label="Next projects"
                >
                  <ChevronRight className="w-5 h-5 xl:w-6 xl:h-6 group-hover:translate-x-0.5 transition-transform" />
                </motion.button>
              </>
            )}

            {/* Enhanced minimalist dots indicator */}
            {projects.length > projectsToShow && (
              <div className="flex justify-center mt-8 lg:mt-10 gap-1.5 lg:gap-2">
                {Array.from({ length: Math.ceil(projects.length / projectsToShow) }, (_, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.2 }}
                    onClick={() => setCurrentIndex(i * projectsToShow)}
                    className={`transition-all duration-300 rounded-full ${
                      Math.floor(currentIndex / projectsToShow) === i 
                        ? 'w-2 h-2 lg:w-2.5 lg:h-2.5 bg-gradient-to-r from-blue-400 to-purple-400 shadow-sm' 
                        : 'w-1.5 h-1.5 lg:w-2 lg:h-2 bg-gray-600 hover:bg-gray-500'
                    }`}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>
            )}

            {/* Mobile buttons below slider */}
            <div className="flex sm:hidden flex-col gap-3 mt-8">
              <motion.button
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={navigateToProjects}
                className="group flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-400 rounded-xl hover:from-blue-500/30 hover:to-purple-500/30 transition-all duration-300 text-base justify-center border border-blue-500/20 hover:border-blue-400/30 backdrop-blur-sm font-medium"
              >
                <span>View All Projects</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-300" />
              </motion.button>
            </div>

            {/* Mobile swipe hint - unchanged */}
            {isMobile && projects.length > projectsToShow && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2, duration: 1 }}
                className="text-center mt-4"
              >
                <p className="text-xs text-gray-500">← Swipe to see more projects →</p>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </section>
  );
});

Projects.displayName = 'Projects';

export default Projects;

// Enhanced project card component with minimalist desktop styling
const EnhancedProjectCard = memo(({ project, index }) => {
  const handleImageError = useCallback((e) => {
    const target = e.currentTarget;
    if (target.src.includes('images.unsplash.com') && !target.src.includes('photo-')) {
      const match = target.src.match(/images\.unsplash\.com\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        const photoId = match[1].split('?')[0];
        target.src = `https://images.unsplash.com/photo-${photoId}?w=600&h=400&fit=crop&crop=center`;
        return;
      }
    }
    
    if (target.src.includes('picsum.photos')) {
      target.src = 'https://via.placeholder.com/600x400/4F46E5/ffffff?text=Project+Image';
    } else if (!target.src.includes('via.placeholder.com')) {
      target.src = `https://picsum.photos/600/400?random=${project.id}`;
    }
  }, [project.id]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="group bg-white/5 backdrop-blur-sm rounded-xl lg:rounded-2xl overflow-hidden hover:bg-white/8 transition-all duration-300 m-2 border border-white/5 hover:border-white/10 shadow-sm hover:shadow-lg hover:shadow-black/20"
    >
      {/* Enhanced image container for desktop */}
      <div className="relative h-48 md:h-52 lg:h-56 xl:h-60 overflow-hidden">
        <img
          src={project.image_url || `https://picsum.photos/600/400?random=${project.id}`}
          alt={project.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={handleImageError}
          loading="lazy"
          decoding="async"
        />
        {/* Subtle overlay enhancement for desktop */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/70 via-gray-900/10 to-transparent group-hover:from-gray-900/60 transition-all duration-300" />
        
        {/* Minimalist hover overlay for desktop */}
        <div className="absolute inset-0 bg-gradient-to-t from-blue-500/0 via-blue-500/0 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden lg:block" />
      </div>
      
      {/* Enhanced content area for desktop */}
      <div className="p-3 md:p-4 lg:p-5 xl:p-6">
        <h3 className="text-base md:text-lg lg:text-xl xl:text-2xl font-bold text-white mb-2 lg:mb-3 line-clamp-1 group-hover:text-blue-400 transition-colors duration-300">
          {project.title}
        </h3>
        <p className="text-gray-300 mb-3 md:mb-4 lg:mb-5 line-clamp-2 text-xs md:text-sm lg:text-base xl:text-base leading-relaxed group-hover:text-gray-200 transition-colors duration-300">
          {project.description}
        </p>
        
        {/* Enhanced tags for desktop */}
        <div className="flex flex-wrap gap-1 md:gap-2 lg:gap-2.5 mb-3 md:mb-4 lg:mb-5">
          {project.tags?.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 md:px-3 md:py-1.5 lg:px-3 lg:py-1.5 bg-blue-500/15 text-blue-400 rounded-lg lg:rounded-xl text-xs lg:text-xs xl:text-sm font-medium border border-blue-500/20 group-hover:bg-blue-500/20 group-hover:border-blue-500/30 transition-colors duration-300"
            >
              {tag}
            </span>
          ))}
          {project.tags?.length > 3 && (
            <span className="px-2 py-1 md:px-3 md:py-1.5 lg:px-3 lg:py-1.5 bg-gray-500/15 text-gray-400 rounded-lg lg:rounded-xl text-xs lg:text-xs xl:text-sm font-medium border border-gray-500/20">
              +{project.tags.length - 3}
            </span>
          )}
        </div>

        {/* Enhanced action links for desktop */}
        <div className="flex gap-3 md:gap-4 lg:gap-5">
          {project.demo_link && (
            <motion.a
              href={project.demo_link}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02, y: -1 }}
              className="flex items-center gap-1 md:gap-2 lg:gap-2 text-white hover:text-blue-400 transition-all duration-300 text-xs md:text-sm lg:text-base font-medium group/link"
            >
              <ExternalLink className="w-3 h-3 md:w-4 md:h-4 lg:w-4 lg:h-4 group-hover/link:scale-110 transition-transform duration-300" />
              <span>Demo</span>
            </motion.a>
          )}
          {project.code_link && (
            <motion.a
              href={project.code_link}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02, y: -1 }}
              className="flex items-center gap-1 md:gap-2 lg:gap-2 text-white hover:text-blue-400 transition-all duration-300 text-xs md:text-sm lg:text-base font-medium group/link"
            >
              <Github className="w-3 h-3 md:w-4 md:h-4 lg:w-4 lg:h-4 group-hover/link:scale-110 transition-transform duration-300" />
              <span>Code</span>
            </motion.a>
          )}
        </div>
      </div>
    </motion.div>
  );
});

EnhancedProjectCard.displayName = 'EnhancedProjectCard';
