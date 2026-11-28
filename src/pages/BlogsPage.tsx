import { useEffect, useState, memo, useMemo } from 'react';
import { ArrowLeft, ArrowUpRight, Clock, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { FALLBACK_RECENT_BLOGS, runWithRetry } from '../data/fallbackContent';
import { BlogCover, type BlogPostItem } from '../components/Blog';
import { ScrollProgressBar, ScrollReveal } from '../components/ScrollReveal';
import { usePageMeta } from '../hooks/usePageMeta';

const BlogsPage = memo(() => {
  const [blogs, setBlogs] = useState<BlogPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest');

  usePageMeta({
    title: 'Writing — Md. Daud Ibrahim | Software Engineering & AI Notes',
    description:
      'Technical articles and engineering notes by Md. Daud Ibrahim covering full-stack development, AI/ML tools, and developer workflows.',
    path: '/blogs',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    const fetchBlogs = async () => {
      try {
        const data = await runWithRetry(async () => {
          const { data: rows, error } = await supabase
            .from('blogs')
            .select('*')
            .order('created_at', { ascending: false });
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

  const filteredBlogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = blogs.filter(
      (b) =>
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.content.toLowerCase().includes(q) ||
        (b.excerpt && b.excerpt.toLowerCase().includes(q))
    );

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [blogs, searchTerm, sortBy]);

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
            Writing // Technical Notes &amp; Essays
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.04em] text-fg">
            Engineering <span className="editorial-italic font-normal text-[1.12em]">Writing</span>.
          </h1>
          <p className="text-[15px] sm:text-base text-fg-secondary max-w-2xl leading-relaxed">
            Notes on full-stack development, applied AI &amp; machine learning, developer tooling,
            and data-driven engineering.
          </p>
        </header>

        {/* Search & Sort */}
        <div className="flex flex-col sm:flex-row gap-3 mb-10">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-fg-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search articles..."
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
            {(['newest', 'oldest', 'title'] as const).map((option) => (
              <button
                key={option}
                onClick={() => setSortBy(option)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-md font-mono text-xs transition-colors capitalize ${
                  sortBy === option ? 'bg-fg text-bg font-medium' : 'text-fg-muted hover:text-fg'
                }`}
              >
                {option === 'title' ? 'A–Z' : option}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[0, 1, 2].map((n) => (
              <div key={n} className="card-surface rounded-2xl overflow-hidden animate-pulse">
                <div className="aspect-[16/10] bg-surface-hover" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-3/4 rounded bg-surface-hover" />
                  <div className="h-3 w-full rounded bg-surface-hover" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="card-surface rounded-2xl p-12 text-center space-y-3">
            <p className="text-sm text-fg-secondary">No articles match your search.</p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="px-4 py-2 rounded-lg bg-fg text-bg text-xs font-mono"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredBlogs.map((blog, idx) => (
              <ScrollReveal key={blog.id} delay={(idx % 3) * 0.05}>
                <Link
                  to={`/blogs/${blog.id}`}
                  className="card-surface rounded-2xl overflow-hidden group h-full flex flex-col hover:bg-surface-hover/50"
                >
                  <div className="aspect-[16/8.5] w-full bg-surface-muted border-b border-subtle overflow-hidden">
                    <BlogCover blog={blog} index={idx} />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2.5 font-mono text-[11px] text-fg-muted">
                        <span className="tabular-nums">
                          {new Date(blog.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3" />
                          {blog.read_time || 5} min
                        </span>
                      </div>

                      <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-fg leading-snug line-clamp-2 group-hover:opacity-75 transition-opacity">
                        {blog.title}
                      </h2>

                      <p className="text-[13px] text-fg-secondary leading-relaxed line-clamp-3">
                        {blog.excerpt || `${blog.content.slice(0, 140)}...`}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-subtle flex items-center justify-between font-mono text-[11px] text-fg-secondary group-hover:text-fg">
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
    </main>
  );
});

BlogsPage.displayName = 'BlogsPage';

export default BlogsPage;
