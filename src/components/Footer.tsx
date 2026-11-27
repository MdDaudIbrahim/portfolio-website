import { memo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUp, Github, Linkedin, Twitter, Facebook } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const SOCIAL_LINKS = [
  { Icon: Github, href: 'https://github.com/MdDaudIbrahim', label: 'GitHub' },
  { Icon: Linkedin, href: 'https://www.linkedin.com/in/mddaudibrahim/', label: 'LinkedIn' },
  { Icon: Twitter, href: 'https://x.com/Daud_1brahim', label: 'X' },
  { Icon: Facebook, href: 'https://www.facebook.com/md.daud05', label: 'Facebook' },
];

const Footer = memo(() => {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const navigate = useNavigate();
  const { theme } = useTheme();

  const jumpTo = (id: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer
      style={{ backgroundColor: 'var(--footer-bg)' }}
      className="border-t border-subtle backdrop-blur-sm text-fg no-print"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-subtle">
          {/* Brand Column */}
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <img
                src={theme === 'dark' ? '/assets/logo-mark-dark.png' : '/assets/logo-mark.png'}
                alt="Daud Ibrahim logo"
                width={32}
                height={32}
                className="w-8 h-8 object-contain shrink-0"
              />
              <span className="font-display font-semibold text-base tracking-tight text-fg">
                Daud Ibrahim
              </span>
            </div>
            <p className="text-sm text-fg-secondary max-w-sm leading-relaxed">
              Full-Stack Developer &amp; Applied AI Builder in Dhaka, Bangladesh—focused on web
              engineering, Data Science, Machine Learning, and Data Analysis.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {SOCIAL_LINKS.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-subtle bg-surface hover:bg-surface-hover hover:border-strong text-fg-secondary hover:text-fg transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted pb-1">
              Navigation
            </div>
            <ul className="space-y-0.5 text-sm text-fg-secondary">
              <li>
                <button
                  onClick={() => jumpTo('about')}
                  className="min-h-[38px] inline-flex items-center hover:text-fg transition-colors"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  onClick={() => jumpTo('experience')}
                  className="min-h-[38px] inline-flex items-center hover:text-fg transition-colors"
                >
                  Experience
                </button>
              </li>
              <li>
                <Link
                  to="/projects"
                  className="min-h-[38px] inline-flex items-center hover:text-fg transition-colors"
                >
                  Projects
                </Link>
              </li>
              <li>
                <Link
                  to="/blogs"
                  className="min-h-[38px] inline-flex items-center hover:text-fg transition-colors"
                >
                  Writing
                </Link>
              </li>
            </ul>
          </div>

          {/* Utilities */}
          <div className="md:col-span-3 space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted pb-1">
              Resources
            </div>
            <ul className="space-y-0.5 text-sm text-fg-secondary">
              <li>
                <Link
                  to="/resume"
                  className="min-h-[38px] inline-flex items-center hover:text-fg transition-colors"
                >
                  Resume / CV
                </Link>
              </li>
              <li>
                <a
                  href="mailto:ur.daudibrahim@gmail.com"
                  className="min-h-[38px] inline-flex items-center hover:text-fg transition-colors"
                >
                  Email
                </a>
              </li>
              <li>
                <Link
                  to="/login"
                  className="min-h-[38px] inline-flex items-center hover:text-fg transition-colors"
                >
                  Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Colophon */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-fg-muted">
          <div>© {currentYear} Md. Daud Ibrahim · Dhaka, Bangladesh</div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline">Press ⌘K to navigate</span>
            <span>React · TypeScript · Supabase</span>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-subtle bg-surface hover:bg-surface-hover text-fg transition-colors"
              aria-label="Scroll to top"
              title="Back to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer;
