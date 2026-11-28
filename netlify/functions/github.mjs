const GITHUB_USERNAME = 'MdDaudIbrahim';

const FALLBACK_USER = {
  public_repos: 36,
  followers: 3,
  following: 1,
  html_url: `https://github.com/${GITHUB_USERNAME}`,
};

const FALLBACK_REPOS = [
  {
    id: 1262049871,
    name: 'portfolio-website',
    description:
      'Personal developer portfolio & ATS-friendly CV web app built with React, TypeScript, Tailwind CSS, and Supabase.',
    html_url: 'https://github.com/MdDaudIbrahim/portfolio-website',
    language: 'TypeScript',
    stargazers_count: 1,
    forks_count: 0,
    fork: false,
    updated_at: '2026-11-27T20:37:35Z',
  },
  {
    id: 1268923970,
    name: 'wbt-summer-2025-2026',
    description: 'Web Technologies coursework, frontend layouts, and full-stack practice projects at AIUB.',
    html_url: 'https://github.com/MdDaudIbrahim/wbt-summer-2025-2026',
    language: 'HTML',
    stargazers_count: 1,
    forks_count: 0,
    fork: false,
    updated_at: '2026-08-04T18:39:20Z',
  },
  {
    id: 1460553238,
    name: 'COMPUTER-VISION-AND-PATTERN-RECOGNITION-FALL-2026-2027',
    description: 'Computer Vision and Pattern Recognition experiments and Jupyter notebooks in Python.',
    html_url:
      'https://github.com/MdDaudIbrahim/COMPUTER-VISION-AND-PATTERN-RECOGNITION-FALL-2026-2027',
    language: 'Jupyter Notebook',
    stargazers_count: 0,
    forks_count: 0,
    fork: false,
    updated_at: '2026-11-16T20:47:55Z',
  },
];

async function fetchJsonWithTimeout(url, headers, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers, signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function handler() {
  const reqHeaders = {
    'User-Agent': 'daudibrahim-portfolio/1.0',
    Accept: 'application/vnd.github+json',
  };

  if (process.env.GITHUB_TOKEN) {
    reqHeaders.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const [rawUser, rawRepos] = await Promise.all([
    fetchJsonWithTimeout(`https://api.github.com/users/${GITHUB_USERNAME}`, reqHeaders),
    fetchJsonWithTimeout(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=15`,
      reqHeaders
    ),
  ]);

  const user =
    rawUser && typeof rawUser.public_repos === 'number'
      ? {
          public_repos: rawUser.public_repos,
          followers: rawUser.followers ?? 0,
          following: rawUser.following ?? 0,
          html_url: rawUser.html_url || FALLBACK_USER.html_url,
        }
      : FALLBACK_USER;

  let repos = FALLBACK_REPOS;
  if (Array.isArray(rawRepos) && rawRepos.length > 0) {
    const curated = rawRepos
      .filter((r) => r && !r.fork)
      .sort((a, b) => {
        if ((b.stargazers_count || 0) !== (a.stargazers_count || 0)) {
          return (b.stargazers_count || 0) - (a.stargazers_count || 0);
        }
        return new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime();
      })
      .slice(0, 3)
      .map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description ?? null,
        html_url: r.html_url,
        language: r.language ?? null,
        stargazers_count: r.stargazers_count ?? 0,
        forks_count: r.forks_count ?? 0,
        fork: false,
        updated_at: r.updated_at,
      }));

    if (curated.length > 0) {
      repos = curated;
    }
  }

  const source = rawUser && Array.isArray(rawRepos) ? 'live' : 'fallback';

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=900, s-maxage=3600, stale-while-revalidate=86400',
      'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=3600, stale-while-revalidate=86400',
    },
    body: JSON.stringify({ user, repos, source }),
  };
}
