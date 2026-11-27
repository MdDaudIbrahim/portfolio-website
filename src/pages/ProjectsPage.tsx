import { useEffect, useState, memo, useMemo, useCallback } from 'react';
import { ArrowLeft, ArrowUpRight, Github, ExternalLink, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import {
  ProjectDetailModal,
  ProjectShowcaseFrame,
  type ProjectItem,
} from '../components/Projects';
import { ScrollProgressBar, ScrollReveal } from '../components/ScrollReveal';

const ProjectsPage = memo(() => {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    const fetchProjects = async () => {
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        if (active) setProjects(data || []);
      } catch (err) {
        console.error('Error fetching projects:', err);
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
    const tags = new Set<string>();
    projects.forEach((p) => p.tags?.forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = projects.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags?.some((t) => t.toLowerCase().includes(q));
      const matchesTag = !selectedTag || p.tags?.includes(selectedTag);
      return matchesSearch && matchesTag;
    });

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
    <main className="min-h-screen bg-bg text-fg pt-28 pb-24">
      <ScrollProgressBar />

      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-xs text-fg-muted hover:text-fg transition-colors mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back home</span>
        </Link>

        {/* Header */}
        <header className="space-y-4 pb-10 border-b border-subtle mb-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-muted">
            Archive // Selected &amp; Experimental Work
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.04em] text-fg">
            All <span className="editorial-italic font-normal text-[1.12em]">Projects</span>.
          </h1>
          <p className="text-[15px] sm:text-base text-fg-secondary max-w-2xl leading-relaxed">
            Full-stack web applications, utilities, and applied AI/ML builds—click any card to
            inspect full details, stack, and live links.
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
                className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-subtle bg-surface text-sm text-fg placeholder:text-fg-muted focus:border-strong focus:outline-none transition-colors"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="inline-flex rounded-lg border border-subtle bg-surface p-1 self-start">
              {(['newest', 'oldest', 'name'] as const).map((option) => (
                <button
                  key={option}
                  onClick={() => setSortBy(option)}
                  className={`px-3 py-1.5 rounded-md font-mono text-xs transition-colors capitalize ${
                    sortBy === option
                      ? 'bg-fg text-bg font-medium'
                      : 'text-fg-muted hover:text-fg'
                  }`}
                >
                  {option === 'name' ? 'A–Z' : option}
                </button>
              ))}
            </div>
          </div>

          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedTag('')}
                className={`px-3 py-1 rounded-md font-mono text-xs border transition-colors ${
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
                  className={`px-3 py-1 rounded-md font-mono text-xs border transition-colors ${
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
                          className="p-1.5 rounded-md border border-subtle bg-bg text-fg-muted hover:text-fg transition-colors shrink-0"
                          aria-label={`Inspect ${project.title}`}
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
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
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-subtle text-[11px] font-mono">
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="text-fg underline underline-offset-4 hover:opacity-70"
                      >
                        Case details
                      </button>
                      <div className="flex items-center gap-4">
                        {project.demo_link && (
                          <a
                            href={project.demo_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-fg-secondary hover:text-fg"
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
                            className="inline-flex items-center gap-1.5 text-fg-secondary hover:text-fg"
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
