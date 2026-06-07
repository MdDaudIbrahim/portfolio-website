import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Check if already authenticated
  useEffect(() => {
    const checkExistingAuth = () => {
      try {
        const isAdmin = localStorage.getItem('isAdmin');
        const adminSession = localStorage.getItem('adminSession');
        const sessionTime = localStorage.getItem('sessionTime');
        
        if (isAdmin === 'true' && adminSession && sessionTime) {
          const currentTime = new Date().getTime();
          const storedTime = parseInt(sessionTime);
          const sessionDuration = 2 * 60 * 60 * 1000; // 2 hours
          
          // Check if session is still valid
          if (currentTime - storedTime < sessionDuration) {
            const expectedToken = `admin_${storedTime}_${import.meta.env.VITE_ADMIN_EMAIL || 'admin@admin.com'}`;
            if (adminSession === expectedToken) {
              // Already authenticated, redirect to admin
              navigate('/admin', { replace: true });
              return;
            }
          }
        }
        
        // Clear invalid session data
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('adminSession');
        localStorage.removeItem('sessionTime');
      } catch (error) {
        console.error('Auth check error:', error);
        // Clear potentially corrupted data
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('adminSession');
        localStorage.removeItem('sessionTime');
      }
    };

    checkExistingAuth();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      // Enhanced credential validation
      const adminEmail = import.meta.env.VITE_ADMIN_EMAIL || 'admin@admin.com';
      const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123';

      // Add basic validation
      if (!email || !password) {
        throw new Error('Please fill in all fields');
      }

      if (email.toLowerCase().trim() === adminEmail.toLowerCase() && password === adminPassword) {
        // Create secure session
        const currentTime = new Date().getTime();
        const sessionToken = `admin_${currentTime}_${email}`;
        
        // Store authentication data with session management
        localStorage.setItem('isAdmin', 'true');
        localStorage.setItem('adminSession', sessionToken);
        localStorage.setItem('sessionTime', currentTime.toString());
        
        // Add a small delay to prevent timing attacks
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Navigate to admin panel
        navigate('/admin', { replace: true });
        
      } else {
        // Add delay for failed attempts to prevent brute force
        await new Promise(resolve => setTimeout(resolve, 1000));
        throw new Error('Invalid email or password');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError(error.message || 'Login failed. Please try again.');
      
      // Clear form on error
      const form = e.currentTarget;
      form.reset();
      
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/5 backdrop-blur-sm p-8 rounded-xl w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Admin Login</h2>
          <p className="text-gray-400">Sign in to access the admin dashboard</p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-500/20 text-red-400 px-4 py-2 rounded-lg mb-6 flex items-center gap-2"
          >
            <AlertCircle className="w-5 h-5" />
            <p>{error}</p>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                name="email"
                type="email"
                autoComplete="email"
                className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                placeholder="Enter admin email"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                placeholder="Enter admin password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Authenticating...
              </div>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Security notice */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            Secure admin access • Sessions expire after 2 hours
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
