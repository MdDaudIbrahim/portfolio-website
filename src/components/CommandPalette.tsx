import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Home,
  User,
  Briefcase,
  FolderGit2,
  FileText,
  Mail,
  FileBadge,
  Copy,
  Check,
  Sun,
  Moon,
  Github,
  Linkedin,
  CornerDownLeft,
  X,
  Layers,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface CommandItem {
  id: string;
  label: string;
  group: 'Navigate' | 'Actions' | 'Social';
  keywords?: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const goToSection = (sectionId: string) => {
    onClose();
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        if (sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 120);
    } else if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const commands: CommandItem[] = useMemo(
    () => [
      {
        id: 'home',
        label: 'Home',
        group: 'Navigate',
        keywords: 'start hero top',
        icon: Home,
        action: () => goToSection('top'),
      },
      {
        id: 'about',
        label: 'About & Currently',
        group: 'Navigate',
        keywords: 'bio overview now dhaka',
        icon: User,
        action: () => goToSection('about'),
      },
      {
        id: 'experience',
        label: 'Experience & Education',
        group: 'Navigate',
        keywords: 'work internship aiub robi',
        icon: Briefcase,
        action: () => goToSection('experience'),
      },
      {
        id: 'projects',
        label: 'Selected Projects',
        group: 'Navigate',
        keywords: 'work portfolio case studies',
        icon: FolderGit2,
        action: () => goToSection('projects'),
      },
      {
        id: 'stack',
        label: 'Tech Stack',
        group: 'Navigate',
        keywords: 'skills react typescript python ai ml quant',
        icon: Layers,
        action: () => goToSection('stack'),
      },
      {
        id: 'all-projects',
        label: 'All Projects Page',
        group: 'Navigate',
        keywords: 'catalog archive',
        icon: FolderGit2,
        action: () => {
          onClose();
          navigate('/projects');
        },
      },
      {
        id: 'blogs',
        label: 'Engineering Notes / Blog',
        group: 'Navigate',
        keywords: 'writing articles posts',
        icon: FileText,
        action: () => {
          onClose();
          navigate('/blogs');
        },
      },
      {
        id: 'cv',
        label: 'CV (Download PDF / DOCX)',
        group: 'Navigate',
        keywords: 'cv resume download pdf docx hire',
        icon: FileBadge,
        action: () => {
          onClose();
          navigate('/cv');
        },
      },
      {
        id: 'contact',
        label: 'Contact & Send Message',
        group: 'Navigate',
        keywords: 'email hire reach out',
        icon: Mail,
        action: () => goToSection('contact'),
      },
      {
        id: 'copy-email',
        label: copiedEmail ? 'Copied: ur.daudibrahim@gmail.com' : 'Copy Email Address',
        group: 'Actions',
        keywords: 'clipboard mail gmail',
        icon: copiedEmail ? Check : Copy,
        action: async () => {
          try {
            await navigator.clipboard.writeText('ur.daudibrahim@gmail.com');
            setCopiedEmail(true);
            setTimeout(() => {
              setCopiedEmail(false);
              onClose();
            }, 900);
          } catch {
            onClose();
          }
        },
      },
      {
        id: 'theme',
        label: theme === 'dark' ? 'Switch to Editorial Crimson Light Mode' : 'Switch to Monochrome Dark Mode',
        group: 'Actions',
        keywords: 'appearance color dark light red crimson',
        icon: theme === 'dark' ? Sun : Moon,
        action: () => {
          toggleTheme();
          onClose();
        },
      },
      {
        id: 'github',
        label: 'Open GitHub (@MdDaudIbrahim)',
        group: 'Social',
        keywords: 'code repositories open source',
        icon: Github,
        action: () => {
          window.open('https://github.com/MdDaudIbrahim', '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'linkedin',
        label: 'Open LinkedIn Profile',
        group: 'Social',
        keywords: 'network career profile',
        icon: Linkedin,
        action: () => {
          window.open('https://www.linkedin.com/in/mddaudibrahim/', '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme, copiedEmail, location.pathname]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        (c.keywords && c.keywords.toLowerCase().includes(q))
    );
  }, [commands, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          filtered[selectedIndex].action();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, filtered, selectedIndex, onClose]);

  if (!open) return null;

  const groups: Array<'Navigate' | 'Actions' | 'Social'> = ['Navigate', 'Actions', 'Social'];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[14vh] px-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-subtle bg-surface shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-subtle">
          <Search className="w-4 h-4 text-fg-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section, copy email, toggle theme..."
            className="w-full bg-transparent text-sm text-fg placeholder:text-fg-muted focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md text-fg-muted hover:text-fg transition-colors"
            aria-label="Close command palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[360px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-fg-muted">
              No matching commands found.
            </div>
          ) : (
            groups.map((group) => {
              const items = filtered.filter((i) => i.group === group);
              if (items.length === 0) return null;
              return (
                <div key={group} className="mb-2 last:mb-0">
                  <div className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                    {group}
                  </div>
                  {items.map((item) => {
                    const globalIdx = filtered.indexOf(item);
                    const isActive = globalIdx === selectedIndex;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onMouseEnter={() => setSelectedIndex(globalIdx)}
                        onClick={item.action}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-colors ${
                          isActive
                            ? 'bg-accent-soft text-accent font-medium'
                            : 'text-fg-secondary hover:bg-surface-hover hover:text-fg'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{item.label}</span>
                        </span>
                        {isActive && <CornerDownLeft className="w-3.5 h-3.5 opacity-70" />}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-subtle font-mono text-[11px] text-fg-muted">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
          </div>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
