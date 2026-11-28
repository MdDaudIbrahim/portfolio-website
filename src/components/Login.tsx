import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { Lock, Mail, AlertCircle, ArrowLeft } from 'lucide-react';

const Login = () => {
  usePageMeta({
    title: 'Admin Sign In — Md. Daud Ibrahim',
    description: 'Private administration login.',
    path: '/login',
    noIndex: true,
  });
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const isAdmin = localStorage.getItem('isAdmin');
      const adminSession = localStorage.getItem('adminSession');
      const sessionTime = localStorage.getItem('sessionTime');

      if (isAdmin === 'true' && adminSession && sessionTime) {
        const currentTime = new Date().getTime();
        const storedTime = parseInt(sessionTime, 10);
        const sessionDuration = 2 * 60 * 60 * 1000;

        if (currentTime - storedTime < sessionDuration) {
          const expectedToken = `admin_${storedTime}_${import.meta.env.VITE_ADMIN_EMAIL || 'admin@admin.com'}`;
          if (adminSession === expectedToken) {
            navigate('/admin', { replace: true });
            return;
          }
        }
      }

      localStorage.removeItem('isAdmin');
      localStorage.removeItem('adminSession');
      localStorage.removeItem('sessionTime');
    } catch {
      localStorage.removeItem('isAdmin');
      localStorage.removeItem('adminSession');
      localStorage.removeItem('sessionTime');
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const email = (formData.get('email') as string) || '';
    const password = (formData.get('password') as string) || '';

    try {
      const adminEmail = import.meta.env.VITE_ADMIN_EMAIL || 'admin@admin.com';
      const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123';

      if (!email || !password) {
        throw new Error('Please fill in all fields');
      }

      if (email.toLowerCase().trim() === adminEmail.toLowerCase() && password === adminPassword) {
        const currentTime = new Date().getTime();
        const sessionToken = `admin_${currentTime}_${email.trim()}`;

        localStorage.setItem('isAdmin', 'true');
        localStorage.setItem('adminSession', sessionToken);
        localStorage.setItem('sessionTime', currentTime.toString());

        await new Promise((resolve) => setTimeout(resolve, 350));
        navigate('/admin', { replace: true });
      } else {
        await new Promise((resolve) => setTimeout(resolve, 800));
        throw new Error('Invalid email or password');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
      e.currentTarget.reset();
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-bg text-fg flex items-center justify-center px-5 pt-20 pb-12">
      <div className="w-full max-w-md space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-xs text-fg-muted hover:text-fg transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to portfolio</span>
        </Link>

        <div className="card-surface rounded-2xl p-7 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl border border-subtle bg-surface-muted flex items-center justify-center">
              <Lock className="w-4 h-4 text-fg" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-fg">
              Admin Sign In
            </h1>
            <p className="text-sm text-fg-secondary">Manage projects, articles, and messages.</p>
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-muted" />
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-subtle bg-bg text-sm text-fg placeholder:text-fg-muted focus:border-strong focus:outline-none"
                  placeholder="Enter admin email"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-[0.12em] text-fg-muted">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-muted" />
                <input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-subtle bg-bg text-sm text-fg placeholder:text-fg-muted focus:border-strong focus:outline-none"
                  placeholder="Enter admin password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-fg text-bg text-sm font-medium hover:opacity-85 transition-opacity disabled:opacity-50 mt-2"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="font-mono text-[11px] text-fg-muted text-center">
            Sessions expire automatically after 2 hours
          </p>
        </div>
      </div>
    </main>
  );
};

export default Login;
