import { useEffect } from 'react';

interface PageMetaOptions {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
  image?: string;
}

const SITE_URL = 'https://daudibrahim.com';
const DEFAULT_IMAGE = `${SITE_URL}/assets/md-daud-ibrahim.jpg`;

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Updates document title, meta description, Open Graph, Twitter, robots,
 * and self-referencing canonical URL per route so Google indexes subpages cleanly.
 */
export function usePageMeta({
  title,
  description,
  path = '/',
  noIndex = false,
  image = DEFAULT_IMAGE,
}: PageMetaOptions) {
  useEffect(() => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = cleanPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${cleanPath}`;

    document.title = title;
    upsertMeta('name', 'title', title);
    upsertMeta('name', 'description', description);
    upsertMeta(
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
    );

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', image);

    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', image);

    upsertCanonical(canonicalUrl);
  }, [title, description, path, noIndex, image]);
}
