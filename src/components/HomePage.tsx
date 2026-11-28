import { memo, useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownRight,
  Check,
  Copy,
  FileText,
  Github,
  Linkedin,
  Twitter,
  Facebook,
  MapPin,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ScrollProgressBar } from './ScrollReveal';
import { usePageMeta } from '../hooks/usePageMeta';
import AboutMe from './AboutMe';
import Experience from './Experience';
import Projects from './Projects';
import TechStack from './TechStack';
import GitHubActivity from './GitHubActivity';
import Blog from './Blog';
import Contact from './Contact';
import Footer from './Footer';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const SOCIAL_LINKS = [
  { Icon: Github, href: 'https://github.com/MdDaudIbrahim', label: 'GitHub' },
  { Icon: Linkedin, href: 'https://www.linkedin.com/in/mddaudibrahim/', label: 'LinkedIn' },
  { Icon: Twitter, href: 'https://x.com/Daud_1brahim', label: 'X' },
  { Icon: Facebook, href: 'https://www.facebook.com/md.daud05', label: 'Facebook' },
];

const formatDhakaTime = () => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Dhaka',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return 'UTC+6';
  }
};

const HomePage = memo(() => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [dhakaTime, setDhakaTime] = useState(formatDhakaTime);

  usePageMeta({
    title: 'Md. Daud Ibrahim — Software Engineer, Full-Stack & Applied AI Developer',
    description:
      'Official portfolio of Md. Daud Ibrahim, a Computer Science & Engineering undergraduate at AIUB in Dhaka, Bangladesh—focused on Software Engineering, Full-Stack Web Development (React.js, Next.js, TypeScript, Node.js, NestJS), AI/ML, and Data Analysis.',
    path: '/',
  });

  useEffect(() => {
    const timer = setInterval(() => setDhakaTime(formatDhakaTime()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const scrollToProjects = useCallback(() => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText('ur.daudibrahim@gmail.com');
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = 'mailto:ur.daudibrahim@gmail.com';
    }
  }, []);

  return (
    <main className="text-fg min-h-screen">
      <ScrollProgressBar />

      {/* Editorial Hero */}
      <section className="relative pt-24 pb-16 sm:pt-36 sm:pb-32 overflow-hidden">
        {/* Sunlit editorial paper wash (active in Light Mode only; none in Dark Mode) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'var(--hero-wash)' }}
        />

        {/* Architectural hairline grid */}
        <div
          className="absolute inset-0 bg-editorial-grid pointer-events-none"
          style={{
            maskImage: 'radial-gradient(ellipse 80% 65% at 50% 18%, #000 20%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 65% at 50% 18%, #000 20%, transparent 100%)',
          }}
        />

        <div className="relative max-w-5xl mx-auto px-5 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-10 items-end">
            {/* Left Typography Column */}
            <div className="lg:col-span-8 space-y-6 sm:space-y-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-subtle bg-surface font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.12em] text-fg-secondary max-w-full"
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="truncate">Open to Full-Stack, Data &amp; AI Roles</span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.06, ease: EDITORIAL_EASE }}
                className="space-y-3.5 sm:space-y-4"
              >
                <h1 className="font-display text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-extrabold tracking-[-0.045em] leading-[1] text-fg">
                  Daud Ibrahim.
                </h1>
                <p className="font-display text-[1.45rem] sm:text-3xl lg:text-[2.15rem] font-medium tracking-[-0.025em] leading-[1.22] text-fg-secondary max-w-2xl">
                  Full-Stack Developer &amp;{' '}
                  <span className="editorial-italic text-fg text-[1.14em]">
                    Applied AI Builder
                  </span>{' '}
                  — bridging web engineering, data, and machine learning.
                </p>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.14, ease: EDITORIAL_EASE }}
                className="text-[15px] sm:text-base text-fg-secondary leading-[1.7] max-w-[56ch]"
              >
                Computer Science undergraduate at AIUB in Dhaka. I build reliable web applications
                with React, TypeScript, Node.js, and Python—focused on{' '}
                <span className="text-fg font-medium">Full-Stack Development</span>,{' '}
                <span className="text-fg font-medium">Data Science</span>,{' '}
                <span className="text-fg font-medium">Machine Learning</span>, and{' '}
                <span className="text-fg font-medium">Data Analysis</span>.
              </motion.p>

              {/* High-Contrast Monochrome Actions (Mobile-First 44px+ targets) */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: EDITORIAL_EASE }}
                className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1"
              >
                <button
                  onClick={scrollToProjects}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg btn-primary text-sm font-medium"
                >
                  <span>Selected Work</span>
                  <ArrowDownRight className="w-4 h-4 shrink-0" />
                </button>

                <Link
                  to="/cv"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg border border-subtle bg-surface hover:bg-surface-hover hover:border-strong text-sm font-medium text-fg transition-colors"
                >
                  <FileText className="w-4 h-4 text-fg-secondary shrink-0" />
                  <span>CV</span>
                </Link>

                <button
                  onClick={handleCopyEmail}
                  className="col-span-2 sm:col-span-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-subtle bg-transparent hover:bg-surface-hover hover:border-strong text-xs font-mono text-fg-secondary hover:text-fg transition-colors"
                  title="Copy ur.daudibrahim@gmail.com"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-fg" />
                      <span className="text-fg">Copied email</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>ur.daudibrahim@gmail.com</span>
                    </>
                  )}
                </button>
              </motion.div>

              {/* Touch-Friendly Social Row */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.28, ease: EDITORIAL_EASE }}
                className="flex flex-wrap items-center gap-2 pt-3 border-t border-subtle max-w-md"
              >
                {SOCIAL_LINKS.map(({ Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-mono text-fg-muted hover:text-fg hover:bg-surface-hover transition-colors"
                    aria-label={label}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </a>
                ))}
              </motion.div>
            </div>

            {/* Right Editorial Portrait Frame */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: EDITORIAL_EASE }}
              className="lg:col-span-4"
            >
              <div className="card-surface rounded-2xl p-2.5 max-w-[310px] mx-auto lg:ml-auto">
                <div className="relative aspect-[4/4.6] rounded-xl overflow-hidden bg-surface-muted group">
                  <img
                    src="/assets/md-daud-ibrahim.jpg"
                    alt="Md. Daud Ibrahim — Software Engineer and Full-Stack Developer at AIUB, Dhaka, Bangladesh"
                    className="w-full h-full object-cover object-top grayscale-[18%] contrast-[1.04] group-hover:grayscale-0 transition-all duration-500"
                    loading="eager"
                    fetchPriority="high"
                    width="310"
                    height="356"
                  />
                  <div className="absolute inset-0 ring-1 ring-inset ring-black/10 dark:ring-white/10 rounded-xl pointer-events-none" />
                </div>

                <div className="pt-3 pb-1 px-1.5 flex items-center justify-between gap-2 font-mono text-[11px] text-fg-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-accent" />
                    Dhaka, BD
                  </span>
                  <span className="tabular-nums">{dhakaTime} BST</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Editorial Flow */}
      <AboutMe />
      <Experience />
      <Projects />
      <TechStack />
      <GitHubActivity />
      <Blog />
      <Contact />
      <Footer />
    </main>
  );
});

HomePage.displayName = 'HomePage';

export default HomePage;
