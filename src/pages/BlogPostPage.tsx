import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, Clock, Copy, Share2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { runWithRetry } from '../data/fallbackContent';
import { ScrollProgressBar } from '../components/ScrollReveal';
import type { BlogPostItem } from '../components/Blog';
import { usePageMeta } from '../hooks/usePageMeta';

const BlogPostPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [blog, setBlog] = useState<BlogPostItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  usePageMeta({
    title: blog
      ? `${blog.title} — Md. Daud Ibrahim`
      : 'Writing — Md. Daud Ibrahim',
    description:
      blog?.excerpt ||
      (blog?.content ? blog.content.slice(0, 155).replace(/\s+/g, ' ').trim() : 'Technical article by Md. Daud Ibrahim.'),
    path: id ? `/blogs/${id}` : '/blogs',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    setImgFailed(false);
    let active = true;

    const loadBlog = async () => {
      if (!id) {
        setLoading(false);
        return;
      }
      try {
        const data = await runWithRetry(async () => {
          const { data: row, error } = await supabase
            .from('blogs')
            .select('*')
            .eq('id', Number(id))
            .single();
          if (error) throw error;
          return row;
        });
        if (active) setBlog(data);
      } catch {
        if (active) setBlog(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadBlog();
    return () => {
      active = false;
    };
  }, [id]);

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-bg text-fg pt-28 pb-24 px-5 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-6 animate-pulse">
          <div className="h-4 w-28 rounded bg-surface-hover" />
          <div className="h-10 w-3/4 rounded bg-surface-hover" />
          <div className="h-64 w-full rounded-2xl bg-surface-hover" />
          <div className="space-y-3">
            <div className="h-4 w-full rounded bg-surface-hover" />
            <div className="h-4 w-5/6 rounded bg-surface-hover" />
            <div className="h-4 w-2/3 rounded bg-surface-hover" />
          </div>
        </div>
      </main>
    );
  }

  if (!blog) {
    return (
      <main className="min-h-screen bg-bg text-fg pt-32 pb-24 px-5 sm:px-6">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <h1 className="font-display text-3xl font-bold">Article not found</h1>
          <p className="text-sm text-fg-secondary">
            The blog post you&apos;re looking for may have been moved or removed.
          </p>
          <Link
            to="/blogs"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-fg text-bg text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to all writing
          </Link>
        </div>
      </main>
    );
  }

  const shareUrl = encodeURIComponent(window.location.href);
  const shareText = encodeURIComponent(`${blog.title} — by Daud Ibrahim`);

  return (
    <main className="min-h-screen text-fg pt-28 pb-24 px-5 sm:px-6">
      <ScrollProgressBar />

      <article className="max-w-3xl mx-auto">
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 font-mono text-xs text-fg-muted hover:text-fg transition-colors mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to writing</span>
        </Link>

        {/* Meta */}
        <header className="space-y-5 pb-8 border-b border-subtle">
          <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-fg-muted">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(blog.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              {blog.read_time || 5} min read
            </span>
            <span>·</span>
            <span>By Daud Ibrahim</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] leading-[1.08] text-fg">
            {blog.title}
          </h1>

          {blog.excerpt && (
            <p className="text-base sm:text-lg text-fg-secondary leading-relaxed">
              {blog.excerpt}
            </p>
          )}
        </header>

        {/* Optional Cover Image */}
        {blog.image_url?.trim() && !imgFailed && (
          <div className="my-8 rounded-2xl overflow-hidden border border-subtle bg-surface-muted">
            <img
              src={blog.image_url.trim()}
              alt={blog.title}
              onError={() => setImgFailed(true)}
              className="w-full max-h-[460px] object-cover"
            />
          </div>
        )}

        {/* Body */}
        <div className="py-8 text-[15px] sm:text-base text-fg-secondary leading-[1.85] whitespace-pre-wrap break-words">
          {blog.content}
        </div>

        {/* Share Footer */}
        <footer className="pt-8 mt-6 border-t border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-fg-muted">
            <Share2 className="w-3.5 h-3.5" />
            <span>Share this note</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={copyShareUrl}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover text-xs font-mono text-fg transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link copied' : 'Copy link'}</span>
            </button>
            <a
              href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover text-xs font-mono text-fg-secondary hover:text-fg transition-colors"
            >
              Post on X
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover text-xs font-mono text-fg-secondary hover:text-fg transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </footer>
      </article>
    </main>
  );
};

export default BlogPostPage;
