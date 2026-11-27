import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Menu, X, Sun, Moon, Search, FileText, ArrowUpRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface NavigationProps {
  onOpenCommandPalette: () => void;
}

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Work' },
  { id: 'stack', label: 'Skills' },
  { id: 'blog', label: 'Writing' },
  { id: 'contact', label: 'Contact' },
];

const Navigation: React.FC<NavigationProps> = ({ onOpenCommandPalette }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);

      if (location.pathname !== '/') {
        setActiveSection('');
        return;
      }
      if (window.scrollY < 240) {
        setActiveSection('');
        return;
      }
      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_ITEMS[i].id);
        if (el && el.getBoundingClientRect().top <= 180) {
          setActiveSection(NAV_ITEMS[i].id);
          return;
        }
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      setIsMenuOpen(false);
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [location.pathname, navigate]
  );

  const handleBrandClick = useCallback(() => {
    setIsMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname, navigate]);

  if (isAdminRoute) return null;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-150 no-print ${
        scrolled
          ? 'bg-bg/95 backdrop-blur-md border-b border-subtle'
          : 'bg-bg/80 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Minimal Typographic Brand */}
        <button
          onClick={handleBrandClick}
          className="flex items-center gap-2.5 group focus:outline-none"
          aria-label="Daud Ibrahim Home"
        >
          <span className="w-7 h-7 rounded-md bg-fg text-bg font-mono text-[11px] font-medium flex items-center justify-center tracking-tight group-hover:opacity-85 transition-opacity">
            DI
          </span>
          <span className="font-display font-semibold text-sm tracking-[-0.01em] text-fg hidden sm:inline">
            Daud Ibrahim
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              (location.pathname === '/' && activeSection === item.id) ||
              (location.pathname.startsWith('/projects') && item.id === 'projects') ||
              (location.pathname.startsWith('/blogs') && item.id === 'blog');

            return (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`px-3 py-1.5 rounded-md text-[13px] transition-colors ${
                  isActive
                    ? 'text-fg font-medium bg-surface-hover'
                    : 'text-fg-muted hover:text-fg'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <Link
            to="/resume"
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              location.pathname === '/resume'
                ? 'bg-fg text-bg border-transparent'
                : 'border-subtle bg-surface text-fg hover:border-strong hover:bg-surface-hover'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Resume</span>
            <ArrowUpRight className="w-3 h-3 opacity-60" />
          </Link>

          <button
            onClick={onOpenCommandPalette}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-subtle bg-surface hover:border-strong hover:bg-surface-hover text-fg-muted hover:text-fg transition-colors font-mono text-[11px]"
            aria-label="Open command palette"
            title="Quick Jump (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5" />
            <span>⌘K</span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-md border border-subtle bg-surface hover:border-strong hover:bg-surface-hover text-fg-secondary hover:text-fg transition-colors"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-md border border-subtle bg-surface text-fg-secondary hover:text-fg transition-colors"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {isMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-subtle bg-bg/98 backdrop-blur-xl px-5 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className="w-full text-left px-3 py-2.5 rounded-md text-sm text-fg-secondary hover:text-fg hover:bg-surface-hover transition-colors"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3 mt-2 border-t border-subtle flex items-center gap-2">
            <Link
              to="/resume"
              onClick={() => setIsMenuOpen(false)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-md bg-fg text-bg text-sm font-medium"
            >
              <FileText className="w-4 h-4" />
              Resume / CV
            </Link>
            <button
              onClick={() => {
                setIsMenuOpen(false);
                onOpenCommandPalette();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md border border-subtle bg-surface text-fg-secondary text-sm font-mono"
            >
              <Search className="w-4 h-4" />
              ⌘K
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navigation;
