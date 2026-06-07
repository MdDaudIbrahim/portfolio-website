import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings, LogOut, Edit3, Trash2, Plus, Save, X, 
  Layout, FileText, Image, Link as LinkIcon, Home, User, FolderOpen, Phone, Eye, Share2, Copy, ExternalLink
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { uploadImage, deleteImage, validateImageUrl, getFallbackImageUrl } from '../services/imageService';
import ProjectModal from './admin/ProjectModal';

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

interface Blog {
  id?: number;
  title: string;
  content: string;
  excerpt?: string;
  image_url?: string;
  read_time?: number;
  created_at?: string;
  updated_at?: string;
}

const AdminPanel = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('projects');
  const [projects, setProjects] = useState<Project[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  // Enhanced authentication check
  useEffect(() => {
    const checkAuthentication = () => {
      try {
        const isAdmin = localStorage.getItem('isAdmin');
        const adminSession = localStorage.getItem('adminSession');
        const sessionTime = localStorage.getItem('sessionTime');
        
        // Check if admin session exists and is valid
        if (isAdmin === 'true' && adminSession && sessionTime) {
          const currentTime = new Date().getTime();
          const storedTime = parseInt(sessionTime);
          const sessionDuration = 2 * 60 * 60 * 1000; // 2 hours in milliseconds
          
          // Check if session is still valid (not expired)
          if (currentTime - storedTime < sessionDuration) {
            // Verify session token format (basic validation)
            const expectedToken = `admin_${storedTime}_${import.meta.env.VITE_ADMIN_EMAIL || 'admin@admin.com'}`;
            if (adminSession === expectedToken) {
              setIsAuthenticated(true);
              setAuthChecking(false);
              return;
            }
          }
        }
        
        // If any check fails, clear storage and redirect
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('adminSession');
        localStorage.removeItem('sessionTime');
        setIsAuthenticated(false);
        setAuthChecking(false);
        navigate('/login', { replace: true });
        
      } catch (error) {
        console.error('Authentication check failed:', error);
        // Clear potentially corrupted data
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('adminSession');
        localStorage.removeItem('sessionTime');
        setIsAuthenticated(false);
        setAuthChecking(false);
        navigate('/login', { replace: true });
      }
    };

    checkAuthentication();
    
    // Check authentication every 5 minutes
    const authInterval = setInterval(checkAuthentication, 5 * 60 * 1000);
    
    return () => clearInterval(authInterval);
  }, [navigate]);

  // Only fetch data if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  const fetchData = async () => {
    try {
      const [projectsData, blogsData] = await Promise.all([
        supabase.from('projects').select('*').order('created_at', { ascending: false }),
        supabase.from('blogs').select('*').order('created_at', { ascending: false })
      ]);

      if (projectsData.data) setProjects(projectsData.data);
      if (blogsData.data) setBlogs(blogsData.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Enhanced sign out with proper cleanup
  const handleSignOut = () => {
    try {
      // Clear all admin-related data
      localStorage.removeItem('isAdmin');
      localStorage.removeItem('adminSession');
      localStorage.removeItem('sessionTime');
      
      // Clear component state
      setIsAuthenticated(false);
      setProjects([]);
      setBlogs([]);
      setEditingProject(null);
      setEditingBlog(null);
      
      // Navigate to home with replacement to prevent back navigation
      navigate('/', { replace: true });
      
      // Show confirmation
      setTimeout(() => {
        alert('Successfully signed out');
      }, 100);
      
    } catch (error) {
      console.error('Sign out error:', error);
      // Force navigation even if there's an error
      window.location.href = '/';
    }
  };

  // Add navigation handler function
  const handleNavigation = useCallback((sectionId: string) => {
    if (sectionId === 'home') {
      // Navigate to home page
      navigate('/', { replace: false });
    } else {
      // Navigate to home page with hash for specific section
      navigate(`/#${sectionId}`, { replace: false });
      
      // Add a small delay to ensure navigation completes, then scroll
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  }, [navigate]);

  // Add delete handlers
  const handleDeleteProject = useCallback(async (id: number) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        const { error } = await supabase
          .from('projects')
          .delete()
          .eq('id', id);

        if (error) throw error;
        
        // Refresh projects list
        fetchData();
      } catch (error) {
        console.error('Error deleting project:', error);
        alert('Error deleting project. Please try again.');
      }
    }
  }, []);

  const handleDeleteBlog = useCallback(async (id: number) => {
    if (window.confirm('Are you sure you want to delete this blog post?')) {
      try {
        const { error } = await supabase
          .from('blogs')
          .delete()
          .eq('id', id);

        if (error) throw error;
        
        // Refresh blogs list
        fetchData();
      } catch (error) {
        console.error('Error deleting blog post:', error);
        alert('Error deleting blog post. Please try again.');
      }
    }
  }, []);

  const handleSaveBlog = useCallback(async (blogData: Blog) => {
    try {
      if (blogData.id) {
        // Update existing blog
        const { error } = await supabase
          .from('blogs')
          .update({
            title: blogData.title,
            content: blogData.content,
            excerpt: blogData.excerpt,
            image_url: blogData.image_url,
            read_time: blogData.read_time,
            updated_at: new Date().toISOString()
          })
          .eq('id', blogData.id);

        if (error) throw error;
      } else {
        // Create new blog
        const { error } = await supabase
          .from('blogs')
          .insert([{
            title: blogData.title,
            content: blogData.content,
            excerpt: blogData.excerpt,
            image_url: blogData.image_url,
            read_time: blogData.read_time
          }]);

        if (error) throw error;
      }
    } catch (error) {
      console.error('Error saving blog:', error);
      alert('Error saving blog post. Please try again.');
      throw error;
    }
  }, []);

  // Show loading spinner while checking authentication
  if (authChecking) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, don't render anything (will redirect)
  if (!isAuthenticated) {
    return null;
  }

  const navigationItems = [
    { icon: Home, label: 'Home', id: 'home' },
    { icon: User, label: 'About', id: 'about' },
    { icon: FolderOpen, label: 'Projects', id: 'projects' },
    { icon: FileText, label: 'Blog', id: 'blog' },
    { icon: Phone, label: 'Contact', id: 'contact' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white px-4 py-20">
      <div className="max-w-6xl mx-auto">
        {/* Header with Navigation */}
        <div className="flex flex-col gap-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <Settings className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-sm text-gray-400">Manage your portfolio content</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors w-full sm:w-auto"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>

          {/* Navigation Bar - Mobile Responsive */}
          <div className="flex flex-wrap gap-2 p-2 bg-white/5 rounded-lg backdrop-blur-sm">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigation(item.id)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 transition-all text-gray-300 hover:text-white text-sm flex-1 sm:flex-none justify-center sm:justify-start min-w-0 group"
              >
                <item.icon className="w-4 h-4 flex-shrink-0 group-hover:scale-110 transition-transform" />
                <span className="hidden sm:inline truncate">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tabs - Mobile Responsive */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {['projects', 'blogs'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap flex-shrink-0
                ${activeTab === tab 
                  ? 'bg-blue-500/20 text-blue-400' 
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
            >
              {tab === 'projects' ? <Layout className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="bg-white/5 rounded-xl p-4 sm:p-6 backdrop-blur-sm">
          {activeTab === 'projects' ? (
            <ProjectsSection 
              projects={projects}
              onEdit={setEditingProject}
              onDelete={async (id) => {
                await handleDeleteProject(id);
                fetchData();
              }}
            />
          ) : (
            <BlogsSection 
              blogs={blogs}
              onEdit={setEditingBlog}
              onDelete={async (id) => {
                await handleDeleteBlog(id);
                fetchData();
              }}
            />
          )}
        </div>
      </div>

      {/* Edit Modals */}
      {editingProject && (
        <ProjectModal
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onSave={async () => {
            await fetchData(); // Refresh the projects list after save
            setEditingProject(null);
          }}
        />
      )}

      {editingBlog && (
        <BlogModal
          blog={editingBlog}
          onClose={() => setEditingBlog(null)}
          onSave={async (data) => {
            await handleSaveBlog(data);
            setEditingBlog(null);
            fetchData();
          }}
        />
      )}
    </div>
  );
};

// Create separate components for these sections
const ProjectsSection = ({ projects, onEdit, onDelete }) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h2 className="text-lg sm:text-xl font-semibold text-white">Projects</h2>
        <button
          onClick={() => onEdit({})}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          Add Project
        </button>
      </div>

      <div className="grid gap-4 sm:gap-6">
        {projects.map((project) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 rounded-lg p-4 group hover:bg-white/10 transition-colors"
          >
            {/* Mobile Layout */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <img
                src={project.image_url || 'https://via.placeholder.com/96x96/4F46E5/ffffff?text=Project'}
                alt={project.title}
                className="w-full sm:w-24 h-48 sm:h-24 rounded-lg object-cover"
                onError={(e) => {
                  e.currentTarget.src = 'https://via.placeholder.com/96x96/4F46E5/ffffff?text=Project';
                }}
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-white mb-1 truncate">{project.title}</h3>
                <p className="text-sm text-gray-400 line-clamp-2 sm:line-clamp-2">{project.description}</p>
                <div className="flex flex-wrap gap-1 sm:gap-2 mt-2">
                  {project.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                  {project.tags.length > 3 && (
                    <span className="px-2 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs">
                      +{project.tags.length - 3}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={() => onEdit(project)}
                  className="flex-1 sm:flex-none p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors flex items-center justify-center gap-2"
                >
                  <Edit3 className="w-4 h-4" />
                  <span className="sm:hidden">Edit</span>
                </button>
                <button
                  onClick={() => onDelete(project.id)}
                  className="flex-1 sm:flex-none p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="sm:hidden">Delete</span>
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const BlogsSection = ({ blogs, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredBlogs, setFilteredBlogs] = useState(blogs);

  useEffect(() => {
    const filtered = blogs.filter(blog =>
      blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      blog.content.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredBlogs(filtered);
  }, [blogs, searchTerm]);

  const copyBlogLink = useCallback(async (blog) => {
    const baseUrl = window.location.origin;
    const blogSlug = blog.title.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 50);
    const blogUrl = `${baseUrl}/#blog-${blog.id}-${blogSlug}`;
    
    try {
      await navigator.clipboard.writeText(blogUrl);
      alert('Blog link copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy link:', error);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = blogUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Blog link copied to clipboard!');
    }
  }, []);

  const openBlogInNewTab = useCallback((blog) => {
    const baseUrl = window.location.origin;
    const blogSlug = blog.title.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 50);
    const blogUrl = `${baseUrl}/#blog-${blog.id}-${blogSlug}`;
    window.open(blogUrl, '_blank');
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <h2 className="text-lg sm:text-xl font-semibold text-white">Blog Posts</h2>
          <button
            onClick={() => onEdit({})}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" />
            Add Blog Post
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search blog posts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 pl-10 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Blog Count */}
        <div className="text-sm text-gray-400">
          {filteredBlogs.length} blog post{filteredBlogs.length !== 1 ? 's' : ''} found
        </div>
      </div>

      {filteredBlogs.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-purple-400" />
          </div>
          <p className="text-gray-400">
            {searchTerm ? 'No blog posts match your search.' : 'No blog posts yet.'}
          </p>
          {!searchTerm && (
            <button
              onClick={() => onEdit({})}
              className="mt-4 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
            >
              Create your first blog post
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:gap-6">
          {filteredBlogs.map((blog, index) => (
            <motion.div
              key={blog.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/5 rounded-lg p-4 group hover:bg-white/10 transition-all duration-200 border border-white/5 hover:border-white/10"
            >
              {/* Mobile-First Layout */}
              <div className="space-y-4">
                {/* Image and Quick Info */}
                <div className="flex gap-4">
                  <div className="relative flex-shrink-0">
                    <img
                      src={blog.image_url || 'https://via.placeholder.com/120x80/8B5CF6/ffffff?text=Blog'}
                      alt={blog.title}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover"
                      onError={(e) => {
                        e.currentTarget.src = 'https://via.placeholder.com/120x80/8B5CF6/ffffff?text=Blog';
                      }}
                    />
                    {blog.read_time && (
                      <div className="absolute -top-2 -right-2 bg-purple-500/90 text-white text-xs px-2 py-1 rounded-full">
                        {blog.read_time}min
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">
                      {blog.title}
                    </h3>
                    <div className="flex flex-wrap gap-2 text-xs text-gray-400 mb-2">
                      <span className="flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(blog.created_at).toLocaleDateString()}
                      </span>
                      {blog.updated_at && blog.updated_at !== blog.created_at && (
                        <span className="text-blue-400">• Updated</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Content Preview */}
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-sm text-gray-300 line-clamp-3">
                    {blog.excerpt || blog.content.substring(0, 150) + '...'}
                  </p>
                </div>

                {/* Stats and Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      {blog.content.length} chars
                    </span>
                    {blog.excerpt && (
                      <span className="flex items-center gap-1 text-green-400">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Has excerpt
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => copyBlogLink(blog)}
                      className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors group/btn"
                      title="Copy blog link"
                    >
                      <Copy className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                    </button>
                    <button
                      onClick={() => openBlogInNewTab(blog)}
                      className="p-2 bg-purple-500/20 text-purple-400 rounded-lg hover:bg-purple-500/30 transition-colors group/btn"
                      title="Open blog in new tab"
                    >
                      <ExternalLink className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                    </button>
                    <button
                      onClick={() => onEdit(blog)}
                      className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors group/btn"
                      title="Edit blog post"
                    >
                      <Edit3 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                    </button>
                    <button
                      onClick={() => onDelete(blog.id)}
                      className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors group/btn"
                      title="Delete blog post"
                    >
                      <Trash2 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

const BlogModal = ({ blog, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    title: blog?.title || '',
    content: blog?.content || '',
    excerpt: blog?.excerpt || '',
    image_url: blog?.image_url || '',
    read_time: blog?.read_time || 5
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [activeTab, setActiveTab] = useState('content');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      let imageUrl = formData.image_url;
      
      // Upload image if a new file was selected
      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }
      
      await onSave({ ...blog, ...formData, image_url: imageUrl });
      onClose();
    } catch (error) {
      console.error('Error in handleSubmit:', error);
      // Don't close modal on error
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (file) => {
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `blog-images/${fileName}`;

      const { data, error } = await supabase.storage
        .from('images')
        .upload(filePath, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Error uploading image. Please try again.');
      throw error;
    } finally {
      setUploading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        alert('Please select a valid image file (JPEG, PNG, or WebP)');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }
      
      setImageFile(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData({ ...formData, image_url: e.target.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setFormData({ ...formData, image_url: '' });
  };

  const estimateReadTime = (text) => {
    const wordsPerMinute = 200;
    const wordCount = text.trim().split(/\s+/).length;
    return Math.max(1, Math.round(wordCount / wordsPerMinute));
  };

  const handleContentChange = (value) => {
    const estimatedTime = estimateReadTime(value);
    setFormData({ 
      ...formData, 
      content: value,
      read_time: estimatedTime
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-xl w-full max-w-4xl max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-white/10">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              {blog?.id ? 'Edit Blog Post' : 'Create Blog Post'}
            </h3>
            <p className="text-sm text-gray-400 mt-1">
              {blog?.id ? 'Update your blog post' : 'Create a new blog post for your audience'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/10 px-4 sm:px-6">
          {[
            { id: 'content', label: 'Content', icon: FileText },
            { id: 'settings', label: 'Settings', icon: Settings },
            { id: 'preview', label: 'Preview', icon: Eye }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm transition-colors relative ${
                activeTab === tab.id
                  ? 'text-blue-400 border-b-2 border-blue-400'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {activeTab === 'content' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Title *
                  <span className="text-xs text-gray-500 ml-2">
                    ({formData.title.length}/100 characters)
                  </span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                  required
                  maxLength={100}
                  placeholder="Enter an engaging blog title..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Excerpt
                  <span className="text-xs text-gray-500 ml-2">
                    ({formData.excerpt.length}/200 characters)
                  </span>
                </label>
                <textarea
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white h-20 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  maxLength={200}
                  placeholder="Brief description that appears in previews..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Content *
                  <span className="text-xs text-gray-500 ml-2">
                    ({formData.content.length} characters, ~{estimateReadTime(formData.content)} min read)
                  </span>
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white h-64 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono text-sm leading-relaxed"
                  required
                  placeholder="Write your blog content here...

You can use:
- Bullet points
- **Bold text**
- *Italic text*
- Line breaks

Tips:
• Keep paragraphs short for better readability
• Use bullet points to break up content
• Add examples to illustrate points"
                />
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">Blog Image</label>
                
                {!formData.image_url ? (
                  <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center hover:border-white/30 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="cursor-pointer flex flex-col items-center gap-4"
                    >
                      <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center">
                        <Image className="w-8 h-8 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-white font-medium">Click to upload image</p>
                        <p className="text-gray-400 text-sm">PNG, JPG, WebP up to 5MB</p>
                      </div>
                    </label>
                  </div>
                ) : (
                  <div className="relative">
                    <img
                      src={formData.image_url}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    {imageFile && (
                      <div className="mt-2 text-sm text-gray-400 truncate">
                        📁 New image: {imageFile.name}
                      </div>
                    )}
                  </div>
                )}
                
                <div className="mt-3 text-xs text-gray-400 bg-white/5 rounded p-3">
                  <p><strong>💡 Image Tips:</strong></p>
                  <ul className="mt-1 space-y-1">
                    <li>• Recommended size: 1200x600px (2:1 ratio)</li>
                    <li>• Maximum file size: 5MB</li>
                    <li>• Use high-quality images for better engagement</li>
                  </ul>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Estimated Read Time
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="number"
                    value={formData.read_time}
                    onChange={(e) => setFormData({ ...formData, read_time: parseInt(e.target.value) || 1 })}
                    className="w-24 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    max="60"
                  />
                  <span className="text-gray-400">minutes</span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, read_time: estimateReadTime(formData.content) })}
                    className="px-3 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors text-sm"
                  >
                    Auto-calculate
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Based on average reading speed of 200 words/minute
                </p>
              </div>
            </div>
          )}

          {activeTab === 'preview' && (
            <div className="space-y-6">
              <div className="bg-white/5 rounded-lg p-6">
                <h2 className="text-2xl font-bold text-white mb-4">{formData.title || 'Untitled Blog Post'}</h2>
                
                <div className="flex items-center gap-4 text-sm text-gray-400 mb-6">
                  <span>📅 {new Date().toLocaleDateString()}</span>
                  <span>⏱️ {formData.read_time} min read</span>
                  <span>👤 Daud Ibrahim</span>
                </div>

                {formData.image_url && (
                  <img
                    src={formData.image_url}
                    alt="Blog preview"
                    className="w-full h-48 object-cover rounded-lg mb-6"
                  />
                )}

                {formData.excerpt && (
                  <p className="text-lg text-gray-300 mb-6 font-medium italic">
                    {formData.excerpt}
                  </p>
                )}

                <div className="prose prose-invert max-w-none">
                  <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                    {formData.content || 'No content yet...'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row gap-4 p-4 sm:p-6 border-t border-white/10 bg-gray-800/50">
          <button
            type="button"
            onClick={onClose}
            disabled={saving || uploading}
            className="w-full sm:w-auto px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving || uploading || !formData.title.trim() || !formData.content.trim()}
            className="w-full sm:flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Uploading Image...
              </div>
            ) : saving ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Saving...
              </div>
            ) : (
              `${blog?.id ? 'Update' : 'Publish'} Blog Post`
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;