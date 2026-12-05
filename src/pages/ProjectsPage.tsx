import { useEffect, useState, memo, useMemo, useCallback } from 'react';
import { ArrowLeft, ArrowUpRight, Github, ExternalLink, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { FALLBACK_FEATURED_PROJECTS, runWithRetry } from '../data/fallbackContent';
import {
  ProjectDetailModal,
  ProjectShowcaseFrame,
  type ProjectItem,
} from '../components/Projects';
import { ScrollProgressBar, ScrollReveal } from '../components/ScrollReveal';
import { usePageMeta } from '../hooks/usePageMeta';
import { sortProjectsByDisplayOrder } from '../utils/projectOrder';

const normalizeTag = (raw: string): string => {
  const cleaned = raw.trim();
  const key = cleaned.toLowerCase();
  if (key === 'js' || key === 'javascript' || key === 'javscript') return 'JavaScript';
  if (key === 'ts' || key === 'typescript') return 'TypeScript';
  if (key === 'html' || key === 'html5') return 'HTML5';
  if (key === 'css' || key === 'css3') return 'CSS3';
  if (key === 'react' || key === 'reactjs' || key === 'react.js') return 'React';
  if (key === 'next' || key === 'nextjs' || key === 'next.js') return 'Next.js';
  if (key === 'node' || key === 'nodejs' || key === 'node.js') return 'Node.js';
  if (key === 'tailwind' || key === 'tailwindcss' || key === 'tailwind css') return 'Tailwind CSS';
  return cleaned;
};

const ProjectsPage = memo(() => {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [sortBy, setSortBy] = useState<'order' | 'newest' | 'oldest' | 'name'>('order');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  usePageMeta({
    title: 'Projects — Md. Daud Ibrahim | Full-Stack, AI/ML & Software Builds',
    description:
      'Explore 25+ deployed web applications, AI-powered tools, data utilities, and desktop software built by Md. Daud Ibrahim (AIUB, Dhaka, Bangladesh).',
    path: '/projects',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    const fetchProjects = async () => {
      try {
        const data = await runWithRetry(async () => {
          const { data: rows, error } = await supabase
            .from('projects')
            .select('*')
            .order('created_at', { ascending: false });
          if (error) throw error;
          return rows || [];
        });
        if (active) setProjects(data.length > 0 ? data : FALLBACK_FEATURED_PROJECTS);
      } catch {
        if (active) setProjects(FALLBACK_FEATURED_PROJECTS);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProjects();
    return () => {
      active = false;
    };
  }, []);

  const allTags = useMemo(() => {
    const map = new Map<string, string>();
    projects.forEach((p) =>
      p.tags?.forEach((t) => {
        const canonical = normalizeTag(t);
        const key = canonical.toLowerCase();
        if (canonical && !map.has(key)) map.set(key, canonical);
      })
    );
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = projects.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags?.some((t) => normalizeTag(t).toLowerCase().includes(q));
      const matchesTag =
        !selectedTag ||
        p.tags?.some((t) => normalizeTag(t).toLowerCase() === selectedTag.toLowerCase());
      return matchesSearch && matchesTag;
    });

    if (sortBy === 'order') {
      return sortProjectsByDisplayOrder(list);
    }

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
      }
      if (sortBy === 'name') return a.title.localeCompare(b.title);
      return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    });
  }, [projects, searchTerm, selectedTag, sortBy]);

  const handleClose = useCallback(() => setActiveProject(null), []);

  return (
    <main className="min-h-screen text-fg pt-28 pb-24">
      <ScrollProgressBar />

      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <Link
          to="/"
          className="min-h-[40px] inline-flex items-center gap-2 font-mono text-xs text-fg-muted hover:text-fg transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back home</span>
        </Link>

        {/* Header */}
        <header className="space-y-4 pb-8 border-b border-subtle mb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-muted">
            Archive // Selected &amp; Experimental Work
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.04em] text-fg">
            All <span className="editorial-italic font-normal text-[1.12em]">Projects</span>.
          </h1>
          <p className="text-[15px] sm:text-base text-fg-secondary max-w-2xl leading-relaxed">
            Full-stack web applications, utilities, and applied AI/ML builds—tap any card to inspect
            full details, stack, and live links.
          </p>
        </header>

        {/* Controls */}
        <div className="space-y-4 mb-10">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-fg-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by title, description, or tech..."
                className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-lg border border-subtle bg-surface text-sm text-fg placeholder:text-fg-muted focus:border-strong focus:outline-none transition-colors"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="w-9 h-9 inline-flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="inline-flex rounded-lg border border-subtle bg-surface p-1 self-start">
              {(['order', 'newest', 'oldest', 'name'] as const).map((option) => (
                <button
                  key={option}
                  onClick={() => setSortBy(option)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-md font-mono text-xs transition-colors capitalize ${
                    sortBy === option
                      ? 'bg-fg text-bg font-medium'
                      : 'text-fg-muted hover:text-fg'
                  }`}
                >
                  {option === 'order' ? 'Featured' : option === 'name' ? 'A–Z' : option}
                </button>
              ))}
            </div>
          </div>

          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedTag('')}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg font-mono text-xs border transition-colors ${
                  selectedTag === ''
                    ? 'bg-fg text-bg border-transparent'
                    : 'border-subtle bg-surface text-fg-secondary hover:text-fg hover:border-strong'
                }`}
              >
                All ({projects.length})
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-lg font-mono text-xs border transition-colors ${
                    selectedTag === tag
                      ? 'bg-fg text-bg border-transparent'
                      : 'border-subtle bg-surface text-fg-secondary hover:text-fg hover:border-strong'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="card-surface rounded-2xl overflow-hidden animate-pulse">
                <div className="aspect-[16/10] bg-surface-hover" />
                <div className="p-6 space-y-3">
                  <div className="h-5 w-1/2 rounded bg-surface-hover" />
                  <div className="h-3.5 w-full rounded bg-surface-hover" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="card-surface rounded-2xl p-12 text-center space-y-3">
            <p className="text-sm text-fg-secondary">No projects matched your current filter.</p>
            {(searchTerm || selectedTag) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedTag('');
                }}
                className="px-4 py-2 rounded-lg bg-fg text-bg text-xs font-mono"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProjects.map((project, index) => (
              <ScrollReveal key={project.id} delay={(index % 2) * 0.05}>
                <article className="card-surface rounded-2xl overflow-hidden group h-full flex flex-col">
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="w-full border-b border-subtle text-left focus:outline-none block"
                  >
                    <ProjectShowcaseFrame project={project} index={index} />
                  </button>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="text-left focus:outline-none min-w-0"
                        >
                          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-fg group-hover:opacity-75 transition-opacity truncate">
                            {project.title}
                          </h2>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-subtle bg-bg text-fg-muted hover:text-fg transition-colors shrink-0"
                          aria-label={`Inspect ${project.title}`}
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-[13px] text-fg-secondary leading-relaxed line-clamp-2">
                        {project.description}
                      </p>

                      {project.tags && project.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {project.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md border border-subtle bg-bg font-mono text-[10px] text-fg-secondary"
                            >
                              {normalizeTag(tag)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-subtle text-xs font-mono">
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="min-h-[40px] inline-flex items-center text-fg underline underline-offset-4 hover:opacity-70"
                      >
                        Inspect preview
                      </button>
                      <div className="flex items-center gap-2">
                        {project.demo_link && (
                          <a
                            href={project.demo_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[40px] px-2.5 rounded-md inline-flex items-center gap-1.5 text-fg-secondary hover:text-fg hover:bg-surface-hover"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Live
                          </a>
                        )}
                        {project.code_link && (
                          <a
                            href={project.code_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[40px] px-2.5 rounded-md inline-flex items-center gap-1.5 text-fg-secondary hover:text-fg hover:bg-surface-hover"
                          >
                            <Github className="w-3.5 h-3.5" />
                            Code
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>

      <ProjectDetailModal project={activeProject} onClose={handleClose} />
    </main>
  );
});

ProjectsPage.displayName = 'ProjectsPage';

export default ProjectsPage;
