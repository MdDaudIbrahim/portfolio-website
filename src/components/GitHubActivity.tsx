import { memo, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, GitFork, Github, Star, Code2, Activity } from 'lucide-react';
import { ScrollReveal, SectionHeading } from './ScrollReveal';

interface GitHubUser {
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
}

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  updated_at: string;
}

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionAllPayload {
  total?: Record<string, number>;
  contributions?: ContributionDay[];
}

const CACHE_KEY = 'github_activity_mddaudibrahim_v4';
const CACHE_TTL = 15 * 60 * 1000;

const FALLBACK_GITHUB_USER: GitHubUser = {
  public_repos: 36,
  followers: 3,
  following: 1,
  html_url: 'https://github.com/MdDaudIbrahim',
};

const FALLBACK_GITHUB_REPOS: GitHubRepo[] = [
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
    description:
      'Web Technologies coursework, frontend layouts, and full-stack practice projects at AIUB.',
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
    description:
      'Computer Vision and Pattern Recognition experiments and Jupyter notebooks in Python.',
    html_url:
      'https://github.com/MdDaudIbrahim/COMPUTER-VISION-AND-PATTERN-RECOGNITION-FALL-2026-2027',
    language: 'Jupyter Notebook',
    stargazers_count: 0,
    forks_count: 0,
    fork: false,
    updated_at: '2026-11-16T20:47:55Z',
  },
];

async function fetchWithTimeout(url: string, timeoutMs = 5500): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

const LEVEL_CLASSES: Record<number, string> = {
  0: 'contrib-level-0',
  1: 'contrib-level-1',
  2: 'contrib-level-2',
  3: 'contrib-level-3',
  4: 'contrib-level-4',
};

const GitHubActivity = memo(() => {
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [allContributions, setAllContributions] = useState<ContributionDay[]>([]);
  const [lastYearContributions, setLastYearContributions] = useState<ContributionDay[]>([]);
  const [yearlyTotals, setYearlyTotals] = useState<Record<string, number>>({});
  const [selectedRange, setSelectedRange] = useState<string>('last');
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadGitHub = async () => {
      try {
        const cachedRaw = sessionStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (Date.now() - cached.timestamp < CACHE_TTL) {
            if (mounted) {
              setUser(cached.user);
              setRepos(cached.repos);
              setAllContributions(cached.allContributions || []);
              setLastYearContributions(cached.lastYearContributions || []);
              setYearlyTotals(cached.yearlyTotals || {});
              setLoading(false);
            }
            return;
          }
        }

        const [ghProxyRes, lastRes, allRes] = await Promise.allSettled([
          fetchWithTimeout('/api/github'),
          fetchWithTimeout('https://github-contributions-api.jogruber.de/v4/MdDaudIbrahim?y=last'),
          fetchWithTimeout('https://github-contributions-api.jogruber.de/v4/MdDaudIbrahim'),
        ]);

        let userData: GitHubUser = FALLBACK_GITHUB_USER;
        let curatedRepos: GitHubRepo[] = FALLBACK_GITHUB_REPOS;
        let lastDays: ContributionDay[] = [];
        let allDays: ContributionDay[] = [];
        let totals: Record<string, number> = {};

        if (ghProxyRes.status === 'fulfilled' && ghProxyRes.value.ok) {
          const contentType = ghProxyRes.value.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const payload = await ghProxyRes.value.json();
            if (payload?.user && typeof payload.user.public_repos === 'number') {
              userData = payload.user;
            }
            if (Array.isArray(payload?.repos) && payload.repos.length > 0) {
              curatedRepos = payload.repos;
            }
          }
        }

        if (lastRes.status === 'fulfilled' && lastRes.value.ok) {
          const payload: ContributionAllPayload = await lastRes.value.json();
          lastDays = payload.contributions || [];
        }

        if (allRes.status === 'fulfilled' && allRes.value.ok) {
          const payload: ContributionAllPayload = await allRes.value.json();
          allDays = payload.contributions || [];
          totals = payload.total || {};
        }

        try {
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({
              timestamp: Date.now(),
              user: userData,
              repos: curatedRepos,
              lastYearContributions: lastDays,
              allContributions: allDays,
              yearlyTotals: totals,
            })
          );
        } catch {
          // ignore quota
        }

        if (mounted) {
          setUser(userData);
          setRepos(curatedRepos);
          setLastYearContributions(lastDays);
          setAllContributions(allDays);
          setYearlyTotals(totals);
        }
      } catch {
        // Silent fallback
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadGitHub();
    return () => {
      mounted = false;
    };
  }, []);

  const availableYears = useMemo(() => {
    return Object.keys(yearlyTotals)
      .filter((k) => /^\d{4}$/.test(k))
      .sort((a, b) => Number(b) - Number(a))
      .slice(0, 3);
  }, [yearlyTotals]);

  const { weeks, activeDays, rangeTotal } = useMemo(() => {
    const source =
      selectedRange === 'last'
        ? lastYearContributions
        : allContributions
            .filter((d) => d.date.startsWith(`${selectedRange}-`))
            .sort((a, b) => a.date.localeCompare(b.date));

    if (!source.length) {
      return { weeks: [] as ContributionDay[][], activeDays: 0, rangeTotal: 0 };
    }

    const cols: ContributionDay[][] = [];
    let active = 0;
    let total = 0;

    for (let i = 0; i < source.length; i += 7) {
      const slice = source.slice(i, i + 7);
      for (const d of slice) {
        total += d.count;
        if (d.count > 0) active++;
      }
      cols.push(slice);
    }

    return { weeks: cols.slice(-53), activeDays: active, rangeTotal: total };
  }, [selectedRange, lastYearContributions, allContributions]);

  return (
    <section className="py-16 sm:py-24 lg:py-28 border-t border-subtle">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <SectionHeading
          index="05"
          label="GitHub Activity"
          title={
            <>
              Building &amp; committing{' '}
              <span className="editorial-italic font-normal text-[1.12em]">consistently</span>.
            </>
          }
          rightSlot={
            <a
              href="https://github.com/MdDaudIbrahim"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] inline-flex items-center gap-1.5 font-mono text-xs text-fg-secondary hover:text-fg transition-colors w-fit group"
            >
              <Github className="w-3.5 h-3.5" />
              <span>github.com/MdDaudIbrahim</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          }
        />

        {/* Live Monochrome Contribution Heatmap Card */}
        <ScrollReveal>
          <div className="card-surface rounded-2xl p-5 sm:p-6 mb-4 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-surface-muted border border-subtle text-fg">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-fg">
                    Live GitHub Contributions
                  </h3>
                  <p className="text-xs text-fg-muted">
                    {hoveredDay
                      ? `${hoveredDay.count} contribution${hoveredDay.count === 1 ? '' : 's'} on ${hoveredDay.date}`
                      : 'Auto-synced from GitHub · Hover any square to inspect'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 font-mono text-xs">
                <div>
                  <span className="text-fg font-semibold text-base tabular-nums">
                    {!loading ? rangeTotal : '—'}
                  </span>
                  <span className="text-fg-muted ml-1.5">contributions</span>
                </div>
                <div className="h-4 w-px bg-[var(--border)]" />
                <div>
                  <span className="text-fg font-semibold text-base tabular-nums">
                    {!loading ? activeDays : '—'}
                  </span>
                  <span className="text-fg-muted ml-1.5">active days</span>
                </div>
                <div className="h-4 w-px bg-[var(--border)] hidden sm:block" />
                <div className="hidden sm:block">
                  <span className="text-fg font-semibold text-base tabular-nums">
                    {user ? user.public_repos : '—'}
                  </span>
                  <span className="text-fg-muted ml-1.5">public repos</span>
                </div>
              </div>
            </div>

            {/* Heatmap Grid */}
            {loading ? (
              <div className="h-[104px] w-full rounded-xl bg-surface-hover animate-pulse" />
            ) : weeks.length > 0 ? (
              <div className="space-y-3.5">
                <div className="overflow-x-auto pb-1">
                  <div className="inline-flex gap-[3px] min-w-full justify-between">
                    {weeks.map((week, wIdx) => (
                      <div key={wIdx} className="flex flex-col gap-[3px]">
                        {week.map((day) => (
                          <div
                            key={day.date}
                            onMouseEnter={() => setHoveredDay(day)}
                            onMouseLeave={() => setHoveredDay(null)}
                            title={`${day.count} contributions on ${day.date}`}
                            className={`w-[11px] h-[11px] sm:w-3 sm:h-3 rounded-[2.5px] transition-transform hover:scale-125 ${
                              LEVEL_CLASSES[day.level] || LEVEL_CLASSES[0]
                            }`}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Year switcher + Legend (mobile-friendly tap sizes) */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 font-mono text-[11px] text-fg-muted">
                  <div className="inline-flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedRange('last')}
                      className={`min-h-[36px] px-3 py-1.5 rounded-lg border transition-colors ${
                        selectedRange === 'last'
                          ? 'bg-fg text-bg border-transparent font-medium'
                          : 'border-subtle bg-bg text-fg-muted hover:text-fg'
                      }`}
                    >
                      Last 12m
                    </button>
                    {availableYears.map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setSelectedRange(yr)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-lg border transition-colors tabular-nums ${
                          selectedRange === yr
                            ? 'bg-fg text-bg border-transparent font-medium'
                            : 'border-subtle bg-bg text-fg-muted hover:text-fg'
                        }`}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="sm:hidden mr-2">Swipe graph →</span>
                    <span>Less</span>
                    {[0, 1, 2, 3, 4].map((lvl) => (
                      <span
                        key={lvl}
                        className={`w-2.5 h-2.5 rounded-[2px] ${LEVEL_CLASSES[lvl]}`}
                      />
                    ))}
                    <span>More</span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </ScrollReveal>

        {/* Top Public Repositories */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[0, 1, 2].map((n) => (
              <div key={n} className="card-surface rounded-2xl p-5 animate-pulse space-y-3">
                <div className="h-4 w-2/3 rounded bg-surface-hover" />
                <div className="h-3 w-full rounded bg-surface-hover" />
                <div className="h-3 w-4/5 rounded bg-surface-hover" />
              </div>
            ))}
          </div>
        ) : repos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {repos.map((repo, idx) => (
              <ScrollReveal key={repo.id} delay={idx * 0.06}>
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card-surface rounded-2xl p-5 h-full flex flex-col justify-between gap-4 group hover:bg-surface-hover/60"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-start gap-2 font-display text-sm font-semibold text-fg min-w-0">
                        <Code2 className="w-3.5 h-3.5 text-fg-muted shrink-0 mt-0.5" />
                        <span className="break-words line-clamp-2 leading-snug">{repo.name}</span>
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-fg-muted group-hover:text-fg group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 transition-all" />
                    </div>
                    <p className="text-xs text-fg-secondary leading-relaxed line-clamp-2">
                      {repo.description || 'Public software engineering repository on GitHub.'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between font-mono text-[11px] text-fg-muted pt-3 border-t border-subtle">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-fg-muted" />
                      {repo.language || 'Code'}
                    </span>
                    <span className="inline-flex items-center gap-3 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        {repo.stargazers_count}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="w-3 h-3" />
                        {repo.forks_count}
                      </span>
                    </span>
                  </div>
                </a>
              </ScrollReveal>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
});

GitHubActivity.displayName = 'GitHubActivity';

export default GitHubActivity;
