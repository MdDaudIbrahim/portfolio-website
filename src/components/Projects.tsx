import React, { useEffect, useState, memo, useCallback } from 'react';
import {
  ArrowUpRight,
  Github,
  ExternalLink,
  X,
  FolderOpen,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { FALLBACK_FEATURED_PROJECTS, runWithRetry } from '../data/fallbackContent';
import { ScrollReveal, SectionHeading } from './ScrollReveal';
import { sortProjectsByDisplayOrder } from '../utils/projectOrder';

export interface ProjectItem {
  id: number;
  title: string;
  description: string;
  image_url: string;
  tags: string[];
  demo_link: string;
  code_link: string;
  created_at?: string;
  display_order?: number | null;
}

const getDisplayHost = (project: ProjectItem): string => {
  const raw = project.demo_link || project.code_link;
  if (!raw) return project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  try {
    const parsed = new URL(raw);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }
};

export const ProjectShowcaseFrame: React.FC<{
  project: ProjectItem;
  index: number;
  interactive?: boolean;
}> = ({ project, index, interactive = true }) => {
  const [failed, setFailed] = useState(!project.image_url);
  const displayHost = getDisplayHost(project);

  return (
    <div className="relative w-full bg-surface-muted bg-editorial-grid pt-3 px-3 sm:pt-3.5 sm:px-3.5 pb-0 overflow-hidden select-none">
      {/* Subtle monochrome top sheen */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(128,128,128,0.08) 0%, transparent 75%)',
        }}
      />

      {/* Elevated Monochrome Browser Window Mockup */}
      <div
        className={`relative rounded-t-lg border border-b-0 border-subtle bg-bg overflow-hidden shadow-[0_-4px_20px_rgba(0,0,0,0.2)] ${
          interactive
            ? 'group-hover:-translate-y-1 group-hover:border-strong transition-all duration-300 ease-out'
            : ''
        }`}
      >
        {/* Minimal Window Chrome */}
        <div className="h-6 px-2.5 flex items-center justify-between gap-2 border-b border-subtle bg-surface">
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-fg/20" />
            <span className="w-1.5 h-1.5 rounded-full bg-fg/20" />
            <span className="w-1.5 h-1.5 rounded-full bg-fg/20" />
          </div>

          <div className="px-2 py-0.5 rounded bg-bg border border-subtle font-mono text-[9px] text-fg-muted truncate max-w-[68%] leading-none">
            {displayHost}
          </div>

          <span className="font-mono text-[9px] text-fg-muted shrink-0">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        {/* Sleek Uncropped Screenshot Viewport */}
        <div className="relative aspect-[16/8.6] w-full bg-surface-muted overflow-hidden flex items-center justify-center">
          {failed || !project.image_url ? (
            <div className="w-full h-full bg-editorial-grid flex flex-col justify-between p-5 text-left">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                <span>Build // {String(index + 1).padStart(2, '0')}</span>
                <span>{project.tags?.[0] || 'Software'}</span>
              </div>
              <div className="font-serif italic text-2xl sm:text-3xl text-fg/85 leading-tight line-clamp-2">
                {project.title}
              </div>
              <div className="h-px w-10 bg-[var(--border-hover)]" />
            </div>
          ) : (
            <img
              src={project.image_url}
              alt={project.title}
              onError={() => setFailed(true)}
              className={`w-full h-full object-contain bg-bg ${
                interactive
                  ? 'group-hover:scale-[1.02] transition-transform duration-500 ease-out'
                  : ''
              }`}
              loading="lazy"
              decoding="async"
            />
          )}

          {/* Subtle bottom fade tying frame cleanly into card */}
          <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
        </div>
      </div>
    </div>
  );
};

export const ProjectDetailModal: React.FC<{
  project: ProjectItem | null;
  onClose: () => void;
}> = ({ project, onClose }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [expandedImage, setExpandedImage] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    setExpandedImage(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (expandedImage) setExpandedImage(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, expandedImage, onClose]);

  if (!project) return null;

  const displayHost = getDisplayHost(project);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div
        className={`w-full rounded-2xl border border-subtle bg-surface overflow-hidden shadow-2xl my-auto transition-all duration-200 ${
          expandedImage ? 'max-w-5xl' : 'max-w-3xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Studio Browser Frame Header */}
        <div className="relative bg-surface-muted bg-editorial-grid pt-4 px-4 sm:pt-6 sm:px-6 pb-0 border-b border-subtle">
          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
            {project.image_url && !imgFailed && (
              <button
                type="button"
                onClick={() => setExpandedImage((prev) => !prev)}
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-bg/95 border border-subtle text-fg-secondary hover:text-fg hover:bg-bg transition-colors"
                aria-label={expandedImage ? 'Restore modal size' : 'Expand preview'}
                title={expandedImage ? 'Restore size' : 'Expand preview'}
              >
                {expandedImage ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-bg/95 border border-subtle text-fg hover:bg-bg transition-colors"
              aria-label="Close project details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-t-xl border border-b-0 border-subtle bg-bg overflow-hidden shadow-xl">
            <div className="h-8 px-3.5 flex items-center justify-between gap-2 border-b border-subtle bg-surface">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-fg/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-fg/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-fg/20" />
              </div>
              <div className="px-3 py-0.5 rounded bg-bg border border-subtle font-mono text-[11px] text-fg-muted truncate max-w-[60%]">
                {displayHost}
              </div>
              <div className="w-10" />
            </div>

            <div
              className={`w-full bg-bg flex items-center justify-center overflow-hidden ${
                expandedImage ? 'max-h-[70vh]' : 'aspect-[16/9]'
              }`}
            >
              {project.image_url && !imgFailed ? (
                <img
                  src={project.image_url}
                  alt={project.title}
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full bg-editorial-grid flex items-center justify-center p-8 text-center">
                  <span className="font-serif italic text-4xl text-fg">{project.title}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Details Body */}
        <div className="p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            {project.created_at && (
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                {new Date(project.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                })}
              </div>
            )}
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-fg">
              {project.title}
            </h3>
          </div>

          <p className="text-[15px] text-fg-secondary leading-[1.75] whitespace-pre-line">
            {project.description}
          </p>

          {project.tags && project.tags.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
                Technologies
              </div>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-md border border-subtle bg-bg font-mono text-xs text-fg-secondary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-subtle">
            {project.demo_link && (
              <a
                href={project.demo_link}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-fg text-bg text-sm font-medium hover:opacity-85 transition-opacity"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Live Demo</span>
              </a>
            )}
            {project.code_link && (
              <a
                href={project.code_link}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-subtle bg-bg hover:bg-surface-hover hover:border-strong text-sm font-medium text-fg transition-colors"
              >
                <Github className="w-4 h-4" />
                <span>Source Code</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Projects = memo(() => {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    let active = true;
    const fetchProjects = async () => {
      try {
        const data = await runWithRetry(async () => {
          const { data: rows, error } = await supabase
            .from('projects')
            .select('*')
            .order('created_at', { ascending: false });
          if (error) throw error;
          return sortProjectsByDisplayOrder(rows || []).slice(0, 4);
        });
        if (active) setProjects(data.length > 0 ? data : FALLBACK_FEATURED_PROJECTS);
      } catch {
        // Gracefully fall back to verified featured projects on transient network/crawler hiccups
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

  const handleClose = useCallback(() => setSelectedProject(null), []);

  return (
    <section id="projects" className="py-16 sm:py-24 lg:py-28 border-t border-subtle">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <SectionHeading
          index="03"
          label="Selected Work"
          title={
            <>
              Things I&apos;ve{' '}
              <span className="editorial-italic font-normal text-[1.12em]">built</span> &amp;
              shipped.
            </>
          }
          rightSlot={
            <Link
              to="/projects"
              className="min-h-[40px] inline-flex items-center gap-1.5 font-mono text-xs text-fg-secondary hover:text-fg transition-colors w-fit group"
            >
              <span>View all projects</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          }
        />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[0, 1].map((n) => (
              <div key={n} className="card-surface rounded-2xl overflow-hidden animate-pulse">
                <div className="aspect-[16/10] bg-surface-hover" />
                <div className="p-6 space-y-3">
                  <div className="h-5 w-1/2 rounded bg-surface-hover" />
                  <div className="h-3.5 w-full rounded bg-surface-hover" />
                  <div className="h-3.5 w-3/4 rounded bg-surface-hover" />
                </div>
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="card-surface rounded-2xl p-12 text-center space-y-3">
            <FolderOpen className="w-8 h-8 text-fg-muted mx-auto" />
            <p className="text-sm text-fg-secondary">Projects are being updated. Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((project, index) => (
              <ScrollReveal key={project.id} delay={index * 0.06}>
                <article className="card-surface rounded-2xl overflow-hidden group h-full flex flex-col">
                  {/* Studio Browser Frame Showcase */}
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="w-full border-b border-subtle text-left focus:outline-none block"
                    aria-label={`Inspect ${project.title}`}
                  >
                    <ProjectShowcaseFrame project={project} index={index} />
                  </button>

                  {/* Card Content */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="text-left group/title focus:outline-none min-w-0"
                        >
                          <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-fg group-hover/title:opacity-75 transition-opacity truncate">
                            {project.title}
                          </h3>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-subtle bg-bg text-fg-muted hover:text-fg hover:border-strong transition-colors shrink-0"
                          title="Inspect full preview & details"
                          aria-label={`View details for ${project.title}`}
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-[13px] text-fg-secondary leading-relaxed line-clamp-2">
                        {project.description}
                      </p>

                      {project.tags && project.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {project.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md border border-subtle bg-bg font-mono text-[10px] text-fg-secondary"
                            >
                              {tag}
                            </span>
                          ))}
                          {project.tags.length > 3 && (
                            <span className="px-1.5 py-0.5 rounded-md font-mono text-[10px] text-fg-muted">
                              +{project.tags.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Links Bar (40px+ mobile touch targets) */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-subtle text-xs font-mono">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="min-h-[40px] inline-flex items-center text-fg hover:opacity-70 transition-opacity underline underline-offset-4"
                      >
                        Inspect preview
                      </button>

                      <div className="flex items-center gap-2">
                        {project.demo_link && (
                          <a
                            href={project.demo_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[40px] px-2.5 rounded-md inline-flex items-center gap-1.5 text-fg-secondary hover:text-fg hover:bg-surface-hover transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Live</span>
                          </a>
                        )}
                        {project.code_link && (
                          <a
                            href={project.code_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[40px] px-2.5 rounded-md inline-flex items-center gap-1.5 text-fg-secondary hover:text-fg hover:bg-surface-hover transition-colors"
                          >
                            <Github className="w-3.5 h-3.5" />
                            <span>Code</span>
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

      <ProjectDetailModal project={selectedProject} onClose={handleClose} />
    </section>
  );
});

Projects.displayName = 'Projects';

export default Projects;
