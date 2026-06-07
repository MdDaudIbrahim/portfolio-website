import React, { useEffect, useState, memo, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Calendar, Clock, User, Share2, Copy, Check, X, Eye, FileText } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

interface BlogPost {
  id: number;
  title: string;
  content: string;
  excerpt?: string;
  image_url?: string;
  read_time?: number;
  created_at: string;
  updated_at?: string;
}

// ShareButton Component
const ShareButton = memo(({ blog, onClose, size = 'normal' }) => {
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const blogUrl = useMemo(() => {
    // Create a shareable URL for the blog
    const baseUrl = window.location.origin;
    const blogSlug = blog.title.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 50);
    return `${baseUrl}/#blog-${blog.id}-${blogSlug}`;
  }, [blog]);

  const copyToClipboard = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(blogUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy link:', error);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = blogUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [blogUrl]);

  const shareOptions = useMemo(() => [
    {
      name: 'Copy Link',
      icon: copied ? Check : Copy,
      color: copied ? 'text-green-400' : 'text-blue-400',
      bgColor: copied ? 'bg-green-500/20' : 'bg-blue-500/20',
      hoverColor: copied ? 'hover:bg-green-500/30' : 'hover:bg-blue-500/30',
      action: copyToClipboard,
      text: copied ? 'Copied!' : 'Copy Link',
      description: copied ? 'Link copied to clipboard' : 'Copy link to clipboard'
    },
    {
      name: 'Twitter',
      icon: () => (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      ),
      color: 'text-gray-300',
      bgColor: 'bg-gray-500/20',
      hoverColor: 'hover:bg-gray-500/30',
      action: () => {
        const text = `Check out this blog post: "${blog.title}" by Daud Ibrahim`;
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(blogUrl)}`;
        window.open(twitterUrl, '_blank');
        setShowShareModal(false);
      },
      description: 'Share on Twitter'
    },
    {
      name: 'Facebook',
      icon: () => (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      ),
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/20',
      hoverColor: 'hover:bg-blue-500/30',
      action: () => {
        const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(blogUrl)}`;
        window.open(facebookUrl, '_blank');
        setShowShareModal(false);
      },
      description: 'Share on Facebook'
    },
    {
      name: 'LinkedIn',
      icon: () => (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
        </svg>
      ),
      color: 'text-blue-600',
      bgColor: 'bg-blue-600/20',
      hoverColor: 'hover:bg-blue-600/30',
      action: () => {
        const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(blogUrl)}`;
        window.open(linkedinUrl, '_blank');
        setShowShareModal(false);
      },
      description: 'Share on LinkedIn'
    }
  ], [blogUrl, copied, copyToClipboard, blog.title]);

  const isSmall = size === 'small';
  const buttonClass = isSmall 
    ? "p-2 bg-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/30 transition-colors"
    : "flex items-center gap-2 px-4 py-2 bg-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/30 transition-colors text-sm";

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowShareModal(true)}
        className={buttonClass}
        title="Share this blog post"
      >
        <Share2 className={isSmall ? "w-3 h-3 md:w-4 md:h-4" : "w-4 h-4"} />
        {!isSmall && <span className="hidden sm:inline">Share</span>}
      </motion.button>

      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-gray-800 rounded-2xl p-6 w-full max-w-md mx-auto border border-white/10 backdrop-blur-sm shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-white">Share Blog Post</h3>
                  <p className="text-sm text-gray-400 mt-1">Choose how you'd like to share</p>
                </div>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Blog Preview */}
              <div className="bg-white/5 rounded-lg p-4 mb-6 border border-white/10">
                <h4 className="text-white font-medium text-sm line-clamp-2 mb-2">{blog.title}</h4>
                <p className="text-gray-400 text-xs">By Daud Ibrahim</p>
              </div>

              {/* Share Options */}
              <div className="grid grid-cols-2 gap-3">
                {shareOptions.map((option, index) => (
                  <motion.button
                    key={option.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => {
                      option.action();
                      if (option.name !== 'Copy Link') {
                        setShowShareModal(false);
                      }
                    }}
                    className={`flex flex-col items-center gap-3 p-4 rounded-xl transition-all duration-200 ${option.color} ${option.bgColor} ${option.hoverColor} border border-transparent hover:border-white/20 group`}
                  >
                    <div className="p-3 rounded-full bg-white/10 group-hover:bg-white/20 transition-colors">
                      {typeof option.icon === 'function' ? (
                        <option.icon />
                      ) : (
                        <option.icon className="w-6 h-6" />
                      )}
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-sm">{option.text || option.name}</div>
                      <div className="text-xs opacity-80 mt-1">{option.description}</div>
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Footer */}
              <div className="mt-6 pt-4 border-t border-white/10">
                <button
                  onClick={() => setShowShareModal(false)}
                  className="w-full py-2 text-gray-400 hover:text-white transition-colors text-sm"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
});

ShareButton.displayName = 'ShareButton';

// Memoized BlogCard Component
const BlogCard = memo(({ blog, index, onReadMore, isMobile }) => {
  const handleImageError = useCallback((e) => {
    const target = e.currentTarget;
    console.log('Image failed to load:', target.src);
    
    // Check if we're already showing a fallback
    if (target.src.includes('via.placeholder.com')) {
      console.log('Fallback image also failed');
      return;
    }
    
    // Try a different fallback image
    const fallbackUrl = `https://via.placeholder.com/600x400/8B5CF6/ffffff?text=Blog+Post`;
    console.log('Switching to fallback:', fallbackUrl);
    target.src = fallbackUrl;
  }, []);

  const formatDate = useCallback((dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }, []);

  const truncateText = useCallback((text, maxLength) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  }, []);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      viewport={{ once: true, margin: "-50px" }}
      className="group bg-white/5 backdrop-blur-sm rounded-xl overflow-hidden hover:bg-white/10 transition-all duration-300 m-2 border border-white/5 hover:border-white/20"
    >
      <div className="relative h-48 md:h-52 lg:h-56 overflow-hidden">
        <img
          src={blog.image_url || `https://picsum.photos/600/400?random=${blog.id}`}
          alt={blog.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={handleImageError}
          onLoad={() => console.log('Image loaded successfully:', blog.image_url || `https://picsum.photos/600/400?random=${blog.id}`)}
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent" />
        
        {/* Mobile Quick Action Overlay */}
        {isMobile && (
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onReadMore(blog)}
              className="p-2 bg-black/50 backdrop-blur-sm rounded-lg text-white hover:bg-black/70 transition-colors"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="p-3 md:p-4 lg:p-6">
        <div className="flex items-center gap-3 md:gap-4 text-xs md:text-sm text-gray-400 mb-3">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3 md:w-4 md:h-4" />
            <span>{formatDate(blog.created_at)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3 md:w-4 md:h-4" />
            <span>{blog.read_time || 5} min read</span>
          </div>
        </div>

        <h3 className="text-base md:text-lg lg:text-xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors line-clamp-2">
          {isMobile ? truncateText(blog.title, 60) : blog.title}
        </h3>

        <p className="text-gray-300 mb-4 line-clamp-3 text-xs md:text-sm lg:text-base leading-relaxed">
          {isMobile 
            ? truncateText(blog.excerpt || blog.content, 100) 
            : (blog.excerpt || blog.content.substring(0, 150) + '...')
          }
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs md:text-sm text-gray-400">
            <User className="w-3 h-3 md:w-4 md:h-4" />
            <span className="hidden sm:inline">Md. Daud Ibrahim</span>
            <span className="sm:hidden">Author</span>
          </div>
          
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onReadMore(blog)}
              className="flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors text-xs md:text-sm lg:text-base"
            >
              Read More
              <ArrowRight className="w-3 h-3 md:w-4 md:h-4 group-hover:translate-x-1 transition-transform" />
            </motion.button>
            
            <ShareButton blog={blog} size="small" />
          </div>
        </div>
      </div>
    </motion.article>
  );
});

BlogCard.displayName = 'BlogCard';

const Blog = memo(() => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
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

  // Responsive blogs to show - now watches windowWidth
  const blogsToShow = useMemo(() => {
    if (windowWidth < 640) return 1;        // Mobile: 1 blog
    if (windowWidth < 1024) return 2;       // Tablet: 2 blogs
    return 3;                               // Desktop: 3 blogs
  }, [windowWidth]);

  const isMobile = useMemo(() => {
    return windowWidth < 640;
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
    fetchBlogs();
  }, [refreshKey]);

  // Add window focus event to refresh blogs
  useEffect(() => {
    const handleFocus = () => {
      setRefreshKey(prev => prev + 1);
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const fetchBlogs = useCallback(async () => {
    try {
      console.log('Fetching blogs...'); // Debug log
      const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(9); // Limit for better performance

      console.log('Blogs data:', data); // Debug log
      console.log('Blogs error:', error); // Debug log

      if (error) throw error;
      setBlogs(data || []);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto slide - longer interval on mobile
  useEffect(() => {
    if (blogs.length <= blogsToShow) return;

    const interval = setInterval(() => {
      setCurrentIndex((current) => 
        current + blogsToShow >= blogs.length ? 0 : current + 1
      );
    }, isMobile ? 8000 : 5000); // Longer interval on mobile

    return () => clearInterval(interval);
  }, [blogs.length, blogsToShow, isMobile]);

  const handleReadMore = useCallback((blog: BlogPost) => {
    setSelectedBlog(blog);
  }, []);

  const closeBlogModal = useCallback(() => {
    setSelectedBlog(null);
  }, []);

  const handlePrevious = useCallback(() => {
    setCurrentIndex((current) => 
      current === 0 ? Math.max(0, blogs.length - blogsToShow) : current - 1
    );
  }, [blogs.length, blogsToShow]);

  const handleNext = useCallback(() => {
    setCurrentIndex((current) => 
      current + blogsToShow >= blogs.length ? 0 : current + 1
    );
  }, [blogs.length, blogsToShow]);

  const navigateToBlogs = useCallback(() => navigate('/blogs'), [navigate]);

  if (loading) {
    return (
      <section className="py-20 px-4 bg-gradient-to-b from-gray-800 to-gray-900" id="blog">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative py-16 md:py-20 px-4 bg-gradient-to-b from-gray-800 to-gray-900" id="blog">
      {/* Background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 -top-48 -left-48 rounded-full bg-purple-500/10 blur-3xl opacity-50" />
        <div className="absolute w-96 h-96 -bottom-48 -right-48 rounded-full bg-blue-500/10 blur-3xl opacity-50" />
      </div>

      <div className="relative max-w-6xl mx-auto">
        {/* Header - Mobile Optimized */}
        <div className="flex flex-col gap-6 mb-12 md:mb-16">
          <div className="text-center">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="text-2xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"
            >
              Latest Blog Posts
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-sm md:text-base lg:text-lg text-gray-300 max-w-2xl mx-auto"
            >
              Insights, tutorials, and thoughts on web development, AI, and technology trends.
            </motion.p>
          </div>
          
          {/* Desktop button - hidden on mobile */}
          {blogs.length > 0 && (
            <div className="hidden sm:flex justify-center">
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={navigateToBlogs}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors text-sm md:text-base justify-center"
              >
                View All Posts
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          )}
        </div>

        {blogs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-purple-400" />
            </div>
            <p className="text-gray-400 text-lg">No blog posts available yet.</p>
          </motion.div>
        ) : (
          <div className="relative">
            {/* Blog Slider with Touch Support */}
            <div 
              className="overflow-hidden"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              <motion.div 
                className="flex transition-all duration-500 ease-out gap-4 md:gap-6"
                style={{ 
                  transform: `translateX(-${currentIndex * (100 / blogsToShow)}%)`,
                  width: `${Math.ceil(blogs.length / blogsToShow) * 100}%`
                }}
              >
                {blogs.map((blog, index) => (
                  <div
                    key={blog.id}
                    className="flex-shrink-0"
                    style={{ width: `${100 / blogsToShow}%` }}
                  >
                    <BlogCard 
                      blog={blog} 
                      index={index} 
                      onReadMore={handleReadMore}
                      isMobile={isMobile}
                    />
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Navigation Controls */}
            {blogs.length > blogsToShow && (
              <>
                {/* Desktop Navigation Buttons */}
                <div className="hidden md:block">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handlePrevious}
                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-10 h-10 bg-white/5 backdrop-blur-sm rounded-full text-blue-400 hover:bg-white/10 transition-colors flex items-center justify-center border border-white/10"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleNext}
                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-10 h-10 bg-white/5 backdrop-blur-sm rounded-full text-blue-400 hover:bg-white/10 transition-colors flex items-center justify-center border border-white/10"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </motion.button>
                </div>

                {/* Mobile Navigation Dots */}
                <div className="flex justify-center mt-8 gap-2 md:hidden">
                  {Array.from({ length: Math.ceil(blogs.length / blogsToShow) }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentIndex(i * blogsToShow)}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        Math.floor(currentIndex / blogsToShow) === i 
                          ? 'bg-blue-400' 
                          : 'bg-gray-600'
                      }`}
                    />
                  ))}
                </div>

                {/* Desktop Dots Indicator */}
                <div className="hidden md:flex justify-center mt-8 gap-2">
                  {Array.from({ length: Math.ceil(blogs.length / blogsToShow) }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentIndex(i * blogsToShow)}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        Math.floor(currentIndex / blogsToShow) === i 
                          ? 'bg-blue-400' 
                          : 'bg-gray-600'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Mobile button below slider */}
            <div className="flex sm:hidden justify-center mt-8">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={navigateToBlogs}
                className="flex items-center gap-2 px-6 py-3 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors text-base justify-center"
              >
                View All Posts
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Mobile Swipe Hint */}
            {isMobile && blogs.length > blogsToShow && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2, duration: 1 }}
                className="text-center mt-4 md:hidden"
              >
                <p className="text-xs text-gray-500">← Swipe to see more posts →</p>
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* Blog Reading Modal */}
      {selectedBlog && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
          >
            <div className="relative">
              {selectedBlog.image_url && (
                <div className="relative h-48 md:h-64 overflow-hidden">
                  <img
                    src={selectedBlog.image_url}
                    alt={selectedBlog.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-800 via-gray-800/20 to-transparent" />
                </div>
              )}
              
              <button
                onClick={closeBlogModal}
                className="absolute top-4 right-4 p-2 bg-gray-700/80 backdrop-blur-sm text-white rounded-lg hover:bg-gray-600 transition-colors z-10"
              >
                ×
              </button>
            </div>

            <div className="p-4 md:p-6 lg:p-8">
              <div className="flex flex-wrap items-center gap-3 md:gap-4 text-xs md:text-sm text-gray-400 mb-4">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(selectedBlog.created_at).toLocaleDateString()}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {selectedBlog.read_time || 5} min read
                </div>
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  Daud Ibrahim
                </div>
              </div>

              <h1 className="text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold text-white mb-4 md:mb-6">
                {selectedBlog.title}
              </h1>

              {selectedBlog.excerpt && (
                <p className="text-lg text-gray-300 mb-6 font-medium italic">
                  {selectedBlog.excerpt}
                </p>
              )}

              <div className="prose prose-sm md:prose-lg prose-invert max-w-none">
                <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {selectedBlog.content}
                </div>
              </div>

              <div className="mt-6 md:mt-8 pt-6 md:pt-8 border-t border-gray-700 space-y-4">
                <div className="text-center">
                  <p className="text-gray-400 mb-4">
                    Thanks for reading! Feel free to share your thoughts.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <ShareButton blog={selectedBlog} onClose={closeBlogModal} />
                    <button
                      onClick={closeBlogModal}
                      className="px-6 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                    >
                      Close Article
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
});

Blog.displayName = 'Blog';

export default Blog;
