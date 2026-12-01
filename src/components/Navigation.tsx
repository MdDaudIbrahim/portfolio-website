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
  { id: 'projects', label: 'Projects' },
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
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 20);

      if (location.pathname !== '/' || y < 240) {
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

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [location.pathname]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Prevent background page scrolling while mobile drawer is open
  useEffect(() => {
    if (!isMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMenuOpen]);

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
    <>
      <header
        style={{
          backgroundColor: isMenuOpen
            ? 'var(--bg)'
            : scrolled
              ? 'var(--nav-bg)'
              : 'var(--nav-bg-top)',
        }}
        className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-md transition-colors duration-150 no-print ${
          scrolled || isMenuOpen ? 'border-b border-subtle' : 'border-b border-transparent'
        }`}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand (44px tap target) */}
          <button
            onClick={handleBrandClick}
            className="min-h-[44px] pr-2 flex items-center gap-2.5 group focus:outline-none"
            aria-label="Daud Ibrahim Home"
          >
            <img
              src={theme === 'dark' ? '/assets/logo-mark-dark.png' : '/assets/logo-mark.png'}
              alt="Daud Ibrahim logo"
              width={36}
              height={36}
              className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0 group-hover:opacity-85 transition-opacity"
            />
            <span className="font-display font-semibold text-sm tracking-[-0.01em] text-fg">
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
                  className={`px-2.5 lg:px-3 py-1.5 rounded-md text-[13px] transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-accent font-medium bg-accent-soft'
                      : 'text-fg-muted hover:text-fg'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls (44px mobile touch targets) */}
          <div className="flex items-center gap-2">
            <Link
              to="/cv"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                location.pathname === '/cv' || location.pathname === '/resume'
                  ? 'btn-primary border-transparent'
                  : 'border-subtle bg-surface text-fg hover:border-strong hover:bg-surface-hover'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>CV</span>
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
              className="w-11 h-11 md:w-9 md:h-9 inline-flex items-center justify-center rounded-lg border border-subtle bg-surface hover:border-strong hover:bg-surface-hover text-fg-secondary hover:text-fg transition-colors"
              aria-label={theme === 'dark' ? 'Switch to editorial light mode' : 'Switch to monochrome dark mode'}
              title={theme === 'dark' ? 'Switch to editorial light mode' : 'Switch to monochrome dark mode'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="md:hidden w-11 h-11 inline-flex items-center justify-center rounded-lg border border-subtle bg-surface text-fg hover:border-strong transition-colors"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Opaque Mobile Drawer + Dim Scrim */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 top-16 z-40 md:hidden bg-black/60 backdrop-blur-sm no-print"
          onClick={() => setIsMenuOpen(false)}
        >
          <nav
            aria-label="Mobile navigation"
            onClick={(e) => e.stopPropagation()}
            className="bg-bg border-b border-subtle px-5 py-5 space-y-1 shadow-2xl"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="w-full min-h-[46px] px-3.5 rounded-lg flex items-center justify-between text-base font-medium text-fg-secondary hover:text-fg hover:bg-surface-hover transition-colors"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-4 h-4 opacity-40" />
              </button>
            ))}

            <div className="pt-4 mt-3 border-t border-subtle flex items-center gap-2.5">
              <Link
                to="/cv"
                onClick={() => setIsMenuOpen(false)}
                className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-4 rounded-lg btn-primary text-sm font-medium"
              >
                <FileText className="w-4 h-4" />
                <span>CV</span>
              </Link>
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  onOpenCommandPalette();
                }}
                className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 rounded-lg border border-subtle bg-surface text-fg text-sm font-mono"
                aria-label="Open quick search"
              >
                <Search className="w-4 h-4" />
                <span>⌘K</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
};

export default Navigation;
