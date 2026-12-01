import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Briefcase, ChevronDown, GraduationCap, MapPin, Users } from 'lucide-react';
import { ScrollReveal, SectionHeading } from './ScrollReveal';

interface BackgroundItem {
  id: string;
  period: string;
  title: string;
  organization: string;
  location: string;
  badge: string;
  summary: string;
  highlights: string[];
  tags: string[];
  icon: 'education' | 'work' | 'community';
}

const EDUCATION_ITEMS: BackgroundItem[] = [
  {
    id: 'aiub',
    period: '2022 (Sep) – Expected 2027',
    title: 'BSc in Computer Science & Engineering',
    organization: 'American International University-Bangladesh (AIUB)',
    location: 'Kuratoli, Khilkhet, Dhaka',
    badge: 'University',
    summary:
      'Undergraduate CSE student focused on full-stack software engineering, data science, machine learning, and data analysis.',
    highlights: [
      'Core coursework covering Data Structures, Algorithms, Object-Oriented Programming, Database Management Systems, and Software Engineering.',
      'Applying computer science fundamentals across full-stack React/Node.js applications, Python data analysis, and machine learning projects.',
      'Involved in student engineering communities (ESAB AIUB, former IEEE member) and university technical workshops.',
    ],
    tags: ['Computer Science', 'DSA & OOP', 'DBMS', 'Software Engineering', 'Data Science & ML'],
    icon: 'education',
  },
  {
    id: 'college',
    period: '2019 — 2021',
    title: 'Higher Secondary Certificate (HSC)',
    organization: 'Giasuddin Islamic Model College',
    location: 'Narayangonj, Bangladesh',
    badge: 'College · GPA 5.00',
    summary:
      'Completed Higher Secondary studies in Science with a GPA of 5.00, building strong foundations in mathematics and analytical problem-solving.',
    highlights: [
      'Graduated with GPA 5.00 in the Science division.',
      'Focused heavily on Higher Mathematics, Physics, and ICT—sparking deeper interest in programming and software.',
    ],
    tags: ['Science Division', 'GPA 5.00', 'Higher Mathematics', 'ICT'],
    icon: 'education',
  },
  {
    id: 'school',
    period: '2017 — 2019',
    title: 'Secondary School Certificate (SSC)',
    organization: 'Siddhirganj Reboti Mohan Pilot School and College',
    location: 'Narayangonj, Bangladesh',
    badge: 'School',
    summary:
      'Completed foundational schooling where early curiosity about how websites and computers work led to writing my first code.',
    highlights: [
      'Completed Secondary School Certificate (SSC) with strong focus on mathematics and science.',
      'Wrote my first lines of code during high school, kickstarting my path into computer science.',
    ],
    tags: ['Secondary Education', 'Science', 'Early Coding'],
    icon: 'education',
  },
];

const EXPERIENCE_ITEMS: BackgroundItem[] = [
  {
    id: 'dada-trading',
    period: 'Part-Time',
    title: 'IT Operations & Reporting Associate',
    organization: 'Dada Trading House · Official Distributor of Robi Axiata Limited',
    location: 'Dhaka, Bangladesh',
    badge: 'Part-Time Work',
    summary:
      'Part-time IT department role handling hourly portal data reporting, marketing campaign support, and daily technical operations.',
    highlights: [
      'Manage end-to-end operational data reporting by extracting technical datasets from distribution web portals, cleaning, sorting, and structuring spreadsheets in Microsoft Excel, and delivering hourly performance summaries across daily 12-hour cycles.',
      'Support telecom distribution marketing campaigns through promotional poster design, structured report generation, and timely operational visibility.',
      'Maintain day-to-day IT operations, routine system checks, and technical troubleshooting to keep distribution workflows running reliably.',
    ],
    tags: ['Part-Time', 'Microsoft Excel', 'Hourly Reporting', 'Portal Data Extraction', 'Campaign Support', 'IT Maintenance'],
    icon: 'work',
  },
  {
    id: 'community',
    period: '2022 — Present',
    title: 'Student Member & Event Volunteer',
    organization: 'ESAB AIUB · Former IEEE Member',
    location: 'AIUB, Dhaka',
    badge: 'Community',
    summary:
      'Active member of ESAB AIUB, former IEEE student member, and volunteer at university technical events and workshops.',
    highlights: [
      'Active member of the Engineering Students Association of Bangladesh (ESAB AIUB).',
      'Former member of the Institute of Electrical and Electronics Engineers (IEEE).',
      'Volunteered at various university technical events and engineering workshops.',
    ],
    tags: ['ESAB AIUB', 'Former IEEE Member', 'Technical Workshops', 'Volunteering'],
    icon: 'community',
  },
];

const getIcon = (kind: BackgroundItem['icon']) => {
  if (kind === 'work') return Briefcase;
  if (kind === 'community') return Users;
  return GraduationCap;
};

interface ExpandableRowProps {
  item: BackgroundItem;
  isOpen: boolean;
  onToggle: () => void;
}

const ExpandableRow = ({ item, isOpen, onToggle }: ExpandableRowProps) => {
  const Icon = getIcon(item.icon);

  return (
    <article className="border-b border-subtle last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full text-left py-6 px-3 sm:px-5 hover:bg-surface/70 transition-colors focus:outline-none group"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start">
          {/* Period & Badge */}
          <div className="md:col-span-3 flex md:flex-col items-center md:items-start justify-between md:justify-start gap-2">
            <span className="font-mono text-xs text-fg-muted uppercase tracking-[0.08em] tabular-nums">
              {item.period}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-subtle bg-surface font-mono text-[10px] text-fg-secondary">
              <Icon className="w-3 h-3 text-accent" />
              {item.badge}
            </span>
          </div>

          {/* Main Info */}
          <div className="md:col-span-8 space-y-1">
            <h3 className="font-display text-base sm:text-lg font-semibold text-fg tracking-[-0.015em] group-hover:opacity-80 transition-opacity">
              {item.title}
            </h3>
            <p className="text-sm text-fg-secondary font-medium">{item.organization}</p>
            <p className="text-xs sm:text-[13px] text-fg-muted leading-relaxed pt-0.5">
              {item.summary}
            </p>
          </div>

          {/* Expand Cue */}
          <div className="md:col-span-1 flex md:justify-end items-center pt-1">
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-fg-muted group-hover:text-fg transition-colors">
              <span className="md:hidden">{isOpen ? 'Hide details' : 'View details'}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-fg' : ''
                }`}
              />
            </span>
          </div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-3 sm:px-5 pb-6 pt-1">
              <div className="md:ml-[25%] md:pl-6 border-l border-subtle pl-4 space-y-4">
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg-muted">
                  <MapPin className="w-3 h-3" />
                  <span>{item.location}</span>
                </div>

                <ul className="space-y-2 text-sm text-fg-secondary">
                  {item.highlights.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span className="w-1 h-1 rounded-full bg-fg-muted mt-2.5 shrink-0" />
                      <span className="leading-relaxed">{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-md border border-subtle bg-surface font-mono text-[11px] text-fg-secondary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
};

const Experience = memo(() => {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="experience" className="py-16 sm:py-24 lg:py-28 border-t border-subtle">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <SectionHeading
          index="02"
          label="Education & Experience"
          title={
            <>
              Where I&apos;ve{' '}
              <span className="editorial-italic font-normal text-[1.12em]">studied</span> &amp;
              worked.
            </>
          }
          rightSlot={
            <Link
              to="/cv"
              className="min-h-[40px] inline-flex items-center gap-1.5 font-mono text-xs text-fg-secondary hover:text-fg transition-colors w-fit group"
            >
              <span>Full downloadable CV</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          }
        />

        <div className="space-y-8 sm:space-y-10">
          {/* Group 1: Education (University -> College -> School) */}
          <ScrollReveal>
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-1">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Education · Tap any row for details
                </span>
                <span className="font-mono text-[11px] text-fg-muted">
                  University → College → School
                </span>
              </div>

              <div className="card-surface rounded-2xl overflow-hidden">
                {EDUCATION_ITEMS.map((item) => (
                  <ExpandableRow
                    key={item.id}
                    item={item}
                    isOpen={!!expandedIds[item.id]}
                    onToggle={() => toggleItem(item.id)}
                  />
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Group 2: Work Experience & Leadership */}
          <ScrollReveal delay={0.08}>
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-1">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  Work Experience &amp; Activities
                </span>
                <span className="font-mono text-[11px] text-fg-muted">
                  Tap any row for full scope
                </span>
              </div>

              <div className="card-surface rounded-2xl overflow-hidden">
                {EXPERIENCE_ITEMS.map((item) => (
                  <ExpandableRow
                    key={item.id}
                    item={item}
                    isOpen={!!expandedIds[item.id]}
                    onToggle={() => toggleItem(item.id)}
                  />
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
});

Experience.displayName = 'Experience';

export default Experience;
