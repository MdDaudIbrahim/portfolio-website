import { useEffect, useState, memo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Printer,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { ProjectItem } from '../components/Projects';

const SKILL_GROUPS = [
  {
    label: 'Languages',
    items: 'C, C++, Java, Python, JavaScript, TypeScript, SQL',
  },
  {
    label: 'Frontend',
    items: 'HTML5, CSS3, React.js, Next.js, Tailwind CSS',
  },
  {
    label: 'Backend',
    items: 'Node.js, NestJS, REST API Development',
  },
  {
    label: 'Databases & Services',
    items: 'Supabase, Firebase, SQL',
  },
  {
    label: 'AI / Machine Learning',
    items:
      'Machine Learning, Deep Learning, Data Science, Explainable AI (XAI), LLM Integration, Model Training & Evaluation',
  },
  {
    label: 'Data Visualization',
    items: 'Recharts, Data Analysis, Exploratory Data Analysis (EDA)',
  },
  {
    label: 'Tools & Platforms',
    items: 'Git, GitHub, Netlify, MATLAB, Cisco Packet Tracer, LM Studio',
  },
];

const Resume = memo(() => {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;
    const fetchProjects = async () => {
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(6);
        if (error) throw error;
        if (active) setProjects(data || []);
      } catch (err) {
        console.error('Error fetching resume projects:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProjects();
    return () => {
      active = false;
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('ur.daudibrahim@gmail.com');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <main className="min-h-screen bg-bg text-fg pt-24 sm:pt-28 pb-20 sm:pb-24 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Top Utility Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 sm:mb-8 no-print">
          <Link
            to="/"
            className="min-h-[40px] inline-flex items-center gap-2 font-mono text-xs text-fg-muted hover:text-fg transition-colors w-fit"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back home</span>
          </Link>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
            <button
              onClick={copyEmail}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-subtle bg-surface hover:bg-surface-hover text-xs font-mono text-fg transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Email copied' : 'Copy email'}</span>
            </button>

            <button
              onClick={() => window.print()}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-fg text-bg text-xs font-medium hover:opacity-85 transition-opacity"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

        {/* Clean ATS-Friendly Editorial Resume Sheet */}
        <article className="card-surface rounded-2xl p-5 sm:p-11 space-y-8 sm:space-y-10 print-clean">
          {/* Header (Clean portrait beside name on mobile & desktop) */}
          <header className="pb-7 sm:pb-8 border-b border-subtle space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-fg">
                  Md. Daud Ibrahim
                </h1>
                <p className="text-sm sm:text-base text-fg-secondary font-medium">
                  Full-Stack Developer &amp; Applied AI Builder · BSc CSE Student
                </p>
              </div>

              <img
                src="/assets/profile.jpg"
                alt="Md. Daud Ibrahim"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover object-top border border-subtle shrink-0 no-print"
                loading="eager"
              />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-mono text-fg-muted">
                <span className="min-h-[34px] inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  Dhaka, Bangladesh
                </span>
                <a
                  href="mailto:ur.daudibrahim@gmail.com"
                  className="min-h-[34px] inline-flex items-center gap-1.5 hover:text-fg transition-colors break-all"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  ur.daudibrahim@gmail.com
                </a>
                <a
                  href="tel:+8801600004544"
                  className="min-h-[34px] inline-flex items-center gap-1.5 hover:text-fg transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  +880 1600-004544
                </a>
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-mono text-fg-secondary">
                <a
                  href="https://daudibrahim.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[34px] inline-flex items-center gap-1.5 hover:text-fg transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  daudibrahim.com
                </a>
                <a
                  href="https://github.com/MdDaudIbrahim"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[34px] inline-flex items-center gap-1.5 hover:text-fg transition-colors"
                >
                  <Github className="w-3.5 h-3.5 shrink-0" />
                  github.com/MdDaudIbrahim
                </a>
                <a
                  href="https://www.linkedin.com/in/mddaudibrahim/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[34px] inline-flex items-center gap-1.5 hover:text-fg transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5 shrink-0" />
                  linkedin.com/in/mddaudibrahim
                </a>
              </div>
            </div>
          </header>

          {/* Summary */}
          <section className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted">
              Profile Summary
            </h2>
            <p className="text-sm sm:text-[15px] text-fg-secondary leading-[1.75]">
              Computer Science &amp; Engineering undergraduate at AIUB focused on Full-Stack
              Development (React, TypeScript, Node.js, PostgreSQL/Supabase) alongside Data Science,
              Machine Learning, and Data Analysis. Experienced in part-time IT operations and hourly
              operational reporting.
            </p>
          </section>

          {/* Experience */}
          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted pb-2 border-b border-subtle">
              Experience
            </h2>

            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <h3 className="font-display text-base sm:text-lg font-semibold text-fg">
                  IT Operations &amp; Reporting Associate (Part-Time)
                </h3>
                <span className="font-mono text-xs text-fg-muted">Part-Time · Dhaka, BD</span>
              </div>
              <p className="text-sm text-fg-secondary font-medium">
                Dada Trading House (Official Distributor of Robi Axiata Limited)
              </p>
              <ul className="space-y-1.5 pt-1 text-sm text-fg-secondary">
                <li className="flex items-start gap-2.5">
                  <span className="w-1 h-1 rounded-full bg-fg-muted mt-2.5 shrink-0" />
                  <span>
                    Extract operational reports from distribution portals and submit structured
                    hourly technical and performance reports across daily 12-hour operational
                    cycles.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1 h-1 rounded-full bg-fg-muted mt-2.5 shrink-0" />
                  <span>
                    Support distribution marketing campaigns with data tracking, reporting, and
                    operational visibility.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1 h-1 rounded-full bg-fg-muted mt-2.5 shrink-0" />
                  <span>
                    Handle day-to-day technical tasks, system maintenance, and IT troubleshooting
                    for Robi Axiata Limited&apos;s distribution operations.
                  </span>
                </li>
              </ul>
            </div>
          </section>

          {/* Technical Skills */}
          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted pb-2 border-b border-subtle">
              Technical Skills
            </h2>

            <div className="space-y-3">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.label}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 text-sm"
                >
                  <div className="sm:col-span-3 font-medium text-fg">{group.label}</div>
                  <div className="sm:col-span-9 text-fg-secondary">{group.items}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Selected Projects (Live from Supabase) */}
          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted pb-2 border-b border-subtle">
              Selected Projects
            </h2>

            {loading ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-4 w-1/3 rounded bg-surface-hover" />
                <div className="h-3 w-full rounded bg-surface-hover" />
              </div>
            ) : (
              <div className="space-y-5">
                {projects.map((project) => (
                  <div key={project.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-base font-semibold text-fg">
                        {project.title}
                      </h3>
                      <div className="flex items-center gap-2 font-mono text-xs text-fg-muted shrink-0">
                        {project.demo_link && (
                          <a
                            href={project.demo_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[36px] px-2 rounded-md inline-flex items-center gap-1 hover:text-fg hover:bg-surface-hover"
                          >
                            <ExternalLink className="w-3 h-3" />
                            Demo
                          </a>
                        )}
                        {project.code_link && (
                          <a
                            href={project.code_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[36px] px-2 rounded-md inline-flex items-center gap-1 hover:text-fg hover:bg-surface-hover"
                          >
                            <Github className="w-3 h-3" />
                            Code
                          </a>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-fg-secondary leading-relaxed">
                      {project.description}
                    </p>

                    {project.tags && project.tags.length > 0 && (
                      <div className="font-mono text-[11px] text-fg-muted">
                        Stack: {project.tags.join(' · ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Education */}
          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted pb-2 border-b border-subtle">
              Education
            </h2>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <div>
                  <h3 className="font-display text-base font-semibold text-fg">
                    American International University-Bangladesh (AIUB)
                  </h3>
                  <p className="text-sm text-fg-secondary">
                    BSc in Computer Science &amp; Engineering · Dhaka, Bangladesh
                  </p>
                </div>
                <span className="font-mono text-xs text-fg-muted tabular-nums">2022 — Present</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <div>
                  <h3 className="font-display text-base font-semibold text-fg">
                    Giasuddin Islamic Model College, Narayangonj
                  </h3>
                  <p className="text-sm text-fg-secondary">
                    Higher Secondary Certificate (HSC) · GPA 5.00
                  </p>
                </div>
                <span className="font-mono text-xs text-fg-muted tabular-nums">2019 — 2021</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <div>
                  <h3 className="font-display text-base font-semibold text-fg">
                    Siddhirganj Reboti Mohan Pilot School &amp; College
                  </h3>
                  <p className="text-sm text-fg-secondary">Secondary School Certificate (SSC)</p>
                </div>
                <span className="font-mono text-xs text-fg-muted tabular-nums">2011 — 2019</span>
              </div>
            </div>
          </section>

          {/* Leadership & Activities */}
          <section className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted pb-2 border-b border-subtle">
              Leadership &amp; Extracurriculars
            </h2>
            <ul className="space-y-1.5 text-sm text-fg-secondary">
              <li>
                · Active Member — Engineering Students Association of Bangladesh (ESAB AIUB)
              </li>
              <li>· Former Member — Institute of Electrical and Electronics Engineers (IEEE)</li>
              <li>· Volunteer at university technical events and workshops</li>
            </ul>
          </section>
        </article>
      </div>
    </main>
  );
});

Resume.displayName = 'Resume';

export default Resume;
