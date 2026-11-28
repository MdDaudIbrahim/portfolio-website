import React, { useEffect, useState, memo } from 'react';
import { ArrowUpRight, Clock, FileText } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { FALLBACK_RECENT_BLOGS, runWithRetry } from '../data/fallbackContent';
import { ScrollReveal, SectionHeading } from './ScrollReveal';

export interface BlogPostItem {
  id: number;
  title: string;
  content: string;
  excerpt?: string;
  image_url?: string;
  read_time?: number;
  created_at: string;
  updated_at?: string;
}

const formatShortDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

export const BlogCover: React.FC<{ blog: BlogPostItem; index?: number }> = ({
  blog,
  index = 0,
}) => {
  const imageUrl = blog.image_url?.trim() || '';
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(!imageUrl);

  // Clean monochrome architectural plate shown immediately (no blank dark flash or duplicate title)
  return (
    <div className="relative w-full h-full bg-surface-muted bg-editorial-grid p-5 flex flex-col justify-between select-none overflow-hidden">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
        <span>Note // {String(index + 1).padStart(2, '0')}</span>
        <span className="tabular-nums">{blog.read_time || 5} min read</span>
      </div>

      <div className="flex items-end justify-between gap-4">
        <span className="font-serif italic text-5xl text-fg/20 leading-none">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="text-right space-y-1">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-fg-muted">
            {formatShortDate(blog.created_at)}
          </div>
          <div className="h-px w-12 bg-[var(--border-hover)] ml-auto" />
        </div>
      </div>

      {imageUrl && !failed && (
        <img
          src={imageUrl}
          alt={blog.title}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 group-hover:scale-[1.03] transition-all duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
          loading="lazy"
          decoding="async"
        />
      )}
    </div>
  );
};

const Blog = memo(() => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState<BlogPostItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const hash = window.location.hash;
    const match = hash.match(/^#blog-(\d+)/);
    if (match && match[1]) {
      navigate(`/blogs/${match[1]}`, { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    let active = true;
    const fetchBlogs = async () => {
      try {
        const data = await runWithRetry(async () => {
          const { data: rows, error } = await supabase
            .from('blogs')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(3);
          if (error) throw error;
          return rows || [];
        });
        if (active) setBlogs(data.length > 0 ? data : FALLBACK_RECENT_BLOGS);
      } catch {
        if (active) setBlogs(FALLBACK_RECENT_BLOGS);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchBlogs();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="blog" className="py-16 sm:py-24 lg:py-28 border-t border-subtle">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <SectionHeading
          index="06"
          label="Writing"
          title={
            <>
              Engineering{' '}
              <span className="editorial-italic font-normal text-[1.12em]">notes</span> &amp;
              articles.
            </>
          }
          rightSlot={
            <Link
              to="/blogs"
              className="min-h-[40px] inline-flex items-center gap-1.5 font-mono text-xs text-fg-secondary hover:text-fg transition-colors w-fit group"
            >
              <span>All articles</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          }
        />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[0, 1, 2].map((n) => (
              <div key={n} className="card-surface rounded-2xl overflow-hidden animate-pulse">
                <div className="aspect-[16/9] bg-surface-hover" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-3/4 rounded bg-surface-hover" />
                  <div className="h-3 w-full rounded bg-surface-hover" />
                  <div className="h-3 w-2/3 rounded bg-surface-hover" />
                </div>
              </div>
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="card-surface rounded-2xl p-12 text-center space-y-3">
            <FileText className="w-8 h-8 text-fg-muted mx-auto" />
            <p className="text-sm text-fg-secondary">Articles coming soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {blogs.map((blog, idx) => (
              <ScrollReveal key={blog.id} delay={idx * 0.06}>
                <Link
                  to={`/blogs/${blog.id}`}
                  className="card-surface rounded-2xl overflow-hidden group h-full flex flex-col hover:bg-surface-hover/50"
                >
                  <div className="aspect-[16/8.5] w-full bg-surface-muted border-b border-subtle overflow-hidden">
                    <BlogCover blog={blog} index={idx} />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3 font-mono text-[11px] text-fg-muted">
                        <span className="tabular-nums">{formatShortDate(blog.created_at)}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3" />
                          {blog.read_time || 5} min
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-fg leading-snug line-clamp-2 group-hover:opacity-75 transition-opacity">
                        {blog.title}
                      </h3>

                      <p className="text-[13px] text-fg-secondary leading-relaxed line-clamp-3">
                        {blog.excerpt || `${blog.content.slice(0, 140)}...`}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-subtle flex items-center justify-between font-mono text-xs text-fg-secondary group-hover:text-fg transition-colors">
                      <span>Read article</span>
                      <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
});

Blog.displayName = 'Blog';

export default Blog;
