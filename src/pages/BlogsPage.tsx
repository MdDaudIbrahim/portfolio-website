import React, { useEffect, useState, memo, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Search, Filter, Calendar, Clock, User, Tag, Eye, Share2, Copy, Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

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

const ShareButton = memo(({ blog, size = 'normal' }) => {
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const blogUrl = useMemo(() => {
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
    : "flex items-center gap-2 px-4 py-2 bg-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/30 transition-colors";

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

const BlogCard = memo(({ blog, index, onReadMore }) => {
  const handleImageError = useCallback((e) => {
    const target = e.currentTarget;
    if (!target.src.includes('via.placeholder.com')) {
      target.src = 'https://via.placeholder.com/600x400/8B5CF6/ffffff?text=Blog+Post';
    }
  }, []);

  const formatDate = useCallback((dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }, []);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className="bg-white/5 backdrop-blur-sm rounded-xl overflow-hidden group hover:bg-white/10 transition-all duration-300 border border-white/10 hover:border-white/20"
    >
      <div className="relative h-48 md:h-56 overflow-hidden">
        <img
          src={blog.image_url || `https://picsum.photos/600/400?random=${blog.id}`}
          alt={blog.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={handleImageError}
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/70 via-gray-900/10 to-transparent" />
        
        <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm px-3 py-1 rounded-full text-xs text-white flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {formatDate(blog.created_at)}
        </div>
      </div>
      
      <div className="p-6">
        <div className="flex items-center gap-4 text-sm text-gray-400 mb-3">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {blog.read_time || 5} min read
          </div>
          <div className="flex items-center gap-1">
            <User className="w-4 h-4" />
            Daud Ibrahim
          </div>
        </div>

        <h3 className="text-xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors line-clamp-2">
          {blog.title}
        </h3>

        <p className="text-gray-300 mb-4 line-clamp-3 leading-relaxed">
          {blog.excerpt || blog.content.substring(0, 150) + '...'}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <User className="w-4 h-4" />
            Daud Ibrahim
          </div>
          
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onReadMore(blog)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <Eye className="w-4 h-4" />
              Read More
            </motion.button>
            
            <ShareButton blog={blog} size="small" />
          </div>
        </div>
      </div>
    </motion.article>
  );
});

BlogCard.displayName = 'BlogCard';

const BlogsPage = memo(() => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBlogs(data || []);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBlogs = useMemo(() => {
    let filtered = blogs.filter(blog => {
      const matchesSearch = blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           blog.content.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'title':
          return a.title.localeCompare(b.title);
        case 'newest':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return filtered;
  }, [blogs, searchTerm, sortBy]);

  const handleBackNavigation = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  const handleReadMore = useCallback((blog: BlogPost) => {
    setSelectedBlog(blog);
  }, []);

  const closeBlogModal = useCallback(() => {
    setSelectedBlog(null);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading blog posts...</p>
        </div>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white py-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={handleBackNavigation}
            className="mb-6 text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              All Blog Posts
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Dive deep into my thoughts on web development, AI/ML, cybersecurity, and the latest tech trends. 
              Each post is a journey of learning and discovery.
            </p>
          </motion.div>
        </div>

        {/* Filters and Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="bg-white/5 rounded-xl p-6 backdrop-blur-sm border border-white/10 mb-8"
        >
          <div className="grid md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search blog posts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">Title A-Z</option>
            </select>
          </div>

          {/* Active Filters */}
          {searchTerm && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/10">
              <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm flex items-center gap-2">
                Search: "{searchTerm}"
                <button
                  onClick={() => setSearchTerm('')}
                  className="hover:text-purple-300"
                >
                  ×
                </button>
              </span>
            </div>
          )}
        </motion.div>

        {/* Posts Count */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mb-8"
        >
          <p className="text-gray-400">
            Showing {filteredBlogs.length} of {blogs.length} blog posts
          </p>
        </motion.div>

        {/* Blog Posts Grid */}
        {filteredBlogs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-12 h-12 text-purple-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">No blog posts found</h3>
            <p className="text-gray-400 mb-6">
              {searchTerm 
                ? 'Try adjusting your search criteria.' 
                : 'No blog posts available yet.'}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Clear Search
              </button>
            )}
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBlogs.map((blog, index) => (
              <BlogCard key={blog.id} blog={blog} index={index} onReadMore={handleReadMore} />
            ))}
          </div>
        )}

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-400">{blogs.length}</div>
            <div className="text-gray-400">Total Posts</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-400">
              {blogs.reduce((total, blog) => total + (blog.read_time || 5), 0)}
            </div>
            <div className="text-gray-400">Total Minutes</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400">
              {blogs.filter(b => b.excerpt).length}
            </div>
            <div className="text-gray-400">With Excerpts</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-400">
              {new Date().getFullYear()}
            </div>
            <div className="text-gray-400">Current Year</div>
          </div>
        </motion.div>
      </div>

      {/* Blog Reading Modal */}
      {selectedBlog && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 overflow-y-auto">
          {/* Same modal content as in Blog.tsx */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
          >
            {/* Modal content similar to Blog component */}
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
                className="absolute top-4 right-4 p-2 bg-gray-700/80 backdrop-blur-sm text-white rounded-lg hover:bg-gray-600 transition-colors"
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

              <div className="mt-6 md:mt-8 pt-6 md:pt-8 border-t border-gray-700">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <ShareButton blog={selectedBlog} size="normal" />
                  <button
                    onClick={closeBlogModal}
                    className="px-6 py-2 bg-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/30 transition-colors"
                  >
                    Close Article
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
});

BlogsPage.displayName = 'BlogsPage';

export default BlogsPage;
