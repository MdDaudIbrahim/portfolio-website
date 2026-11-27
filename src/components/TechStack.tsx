import { memo, useState } from 'react';
import {
  Code2,
  Database,
  BrainCircuit,
  Terminal,
  Server,
  BarChart3,
  Wrench,
} from 'lucide-react';
import { ScrollReveal, SectionHeading } from './ScrollReveal';

interface TechItem {
  name: string;
  icon?: string;
  invertInDark?: boolean;
}

interface StackCategory {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  items: TechItem[];
  fullWidth?: boolean;
}

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';

const MARQUEE_ROW_1: TechItem[] = [
  { name: 'C', icon: `${DEVICON}/c/c-original.svg` },
  { name: 'C++', icon: `${DEVICON}/cplusplus/cplusplus-original.svg` },
  { name: 'Java', icon: `${DEVICON}/java/java-original.svg` },
  { name: 'Python', icon: `${DEVICON}/python/python-original.svg` },
  { name: 'JavaScript', icon: `${DEVICON}/javascript/javascript-original.svg` },
  { name: 'TypeScript', icon: `${DEVICON}/typescript/typescript-original.svg` },
  { name: 'HTML5', icon: `${DEVICON}/html5/html5-original.svg` },
  { name: 'CSS3', icon: `${DEVICON}/css3/css3-original.svg` },
  { name: 'React.js', icon: `${DEVICON}/react/react-original.svg` },
  { name: 'Next.js', icon: `${DEVICON}/nextjs/nextjs-original.svg`, invertInDark: true },
  { name: 'Tailwind CSS', icon: `${DEVICON}/tailwindcss/tailwindcss-original.svg` },
];

const MARQUEE_ROW_2: TechItem[] = [
  { name: 'Node.js', icon: `${DEVICON}/nodejs/nodejs-original.svg` },
  { name: 'NestJS', icon: `${DEVICON}/nestjs/nestjs-original.svg` },
  { name: 'Supabase', icon: `${DEVICON}/supabase/supabase-original.svg` },
  { name: 'Firebase', icon: `${DEVICON}/firebase/firebase-original.svg` },
  { name: 'SQL', icon: `${DEVICON}/postgresql/postgresql-original.svg` },
  { name: 'Git', icon: `${DEVICON}/git/git-original.svg` },
  { name: 'GitHub', icon: `${DEVICON}/github/github-original.svg`, invertInDark: true },
  { name: 'Netlify', icon: `${DEVICON}/netlify/netlify-original.svg` },
  { name: 'MATLAB', icon: `${DEVICON}/matlab/matlab-original.svg` },
  { name: 'Recharts' },
  { name: 'Explainable AI (XAI)' },
  { name: 'LM Studio' },
];

const STACK_CATEGORIES: StackCategory[] = [
  {
    title: 'Programming Languages',
    subtitle: 'Core languages across software engineering, algorithms, and data',
    icon: Terminal,
    items: [
      { name: 'C', icon: `${DEVICON}/c/c-original.svg` },
      { name: 'C++', icon: `${DEVICON}/cplusplus/cplusplus-original.svg` },
      { name: 'Java', icon: `${DEVICON}/java/java-original.svg` },
      { name: 'Python', icon: `${DEVICON}/python/python-original.svg` },
      { name: 'JavaScript', icon: `${DEVICON}/javascript/javascript-original.svg` },
      { name: 'TypeScript', icon: `${DEVICON}/typescript/typescript-original.svg` },
      { name: 'SQL', icon: `${DEVICON}/postgresql/postgresql-original.svg` },
    ],
  },
  {
    title: 'Frontend Development',
    subtitle: 'Modern component architecture and responsive web interfaces',
    icon: Code2,
    items: [
      { name: 'HTML5', icon: `${DEVICON}/html5/html5-original.svg` },
      { name: 'CSS3', icon: `${DEVICON}/css3/css3-original.svg` },
      { name: 'React.js', icon: `${DEVICON}/react/react-original.svg` },
      { name: 'Next.js', icon: `${DEVICON}/nextjs/nextjs-original.svg`, invertInDark: true },
      { name: 'Tailwind CSS', icon: `${DEVICON}/tailwindcss/tailwindcss-original.svg` },
    ],
  },
  {
    title: 'Backend Development',
    subtitle: 'Scalable server-side architecture and RESTful APIs',
    icon: Server,
    items: [
      { name: 'Node.js', icon: `${DEVICON}/nodejs/nodejs-original.svg` },
      { name: 'NestJS', icon: `${DEVICON}/nestjs/nestjs-original.svg` },
      { name: 'REST API Development' },
    ],
  },
  {
    title: 'Database & Backend Services',
    subtitle: 'Relational databases, auth, real-time data, and cloud storage',
    icon: Database,
    items: [
      { name: 'Supabase', icon: `${DEVICON}/supabase/supabase-original.svg` },
      { name: 'Firebase', icon: `${DEVICON}/firebase/firebase-original.svg` },
      { name: 'SQL', icon: `${DEVICON}/postgresql/postgresql-original.svg` },
    ],
  },
  {
    title: 'AI / Machine Learning',
    subtitle: 'Model training, explainability, deep learning & LLM workflows',
    icon: BrainCircuit,
    items: [
      { name: 'Machine Learning' },
      { name: 'Deep Learning' },
      { name: 'Data Science' },
      { name: 'Explainable AI (XAI)' },
      { name: 'LLM Integration' },
      { name: 'Model Training & Evaluation' },
    ],
  },
  {
    title: 'Data Visualization & Analysis',
    subtitle: 'Interactive charts, exploration, and insight extraction',
    icon: BarChart3,
    items: [
      { name: 'Recharts' },
      { name: 'Data Analysis' },
      { name: 'Exploratory Data Analysis (EDA)' },
    ],
  },
  {
    title: 'Tools & Platforms',
    subtitle: 'Version control, hosting, simulation, and local AI tooling',
    icon: Wrench,
    fullWidth: true,
    items: [
      { name: 'Git', icon: `${DEVICON}/git/git-original.svg` },
      { name: 'GitHub', icon: `${DEVICON}/github/github-original.svg`, invertInDark: true },
      { name: 'Netlify', icon: `${DEVICON}/netlify/netlify-original.svg` },
      { name: 'MATLAB', icon: `${DEVICON}/matlab/matlab-original.svg` },
      { name: 'Cisco Packet Tracer' },
      { name: 'LM Studio' },
    ],
  },
];

const TechLogo = ({
  src,
  alt,
  invertInDark,
  size = 'w-4 h-4',
}: {
  src?: string;
  alt: string;
  invertInDark?: boolean;
  size?: string;
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) return null;

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`${size} object-contain shrink-0 grayscale opacity-80 group-hover/pill:grayscale-0 group-hover/pill:opacity-100 transition-all duration-300 ${
        invertInDark ? 'dark:invert' : ''
      }`}
    />
  );
};

const MarqueeStrip = ({
  items,
  direction,
}: {
  items: TechItem[];
  direction: 'left' | 'right';
}) => {
  const doubled = [...items, ...items];

  return (
    <div
      className="marquee-group overflow-hidden py-1.5"
      style={{
        maskImage:
          'linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)',
      }}
    >
      <div className={direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right'}>
        {doubled.map((item, idx) => (
          <div
            key={`${item.name}-${idx}`}
            className="group/pill mx-1.5 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-subtle bg-surface hover:border-strong hover:bg-surface-hover hover:-translate-y-0.5 transition-all duration-200 select-none shrink-0"
          >
            <TechLogo
              src={item.icon}
              alt={item.name}
              invertInDark={item.invertInDark}
              size="w-4 h-4"
            />
            <span className="font-mono text-xs text-fg-secondary group-hover/pill:text-fg transition-colors whitespace-nowrap">
              {item.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const TechStack = memo(() => {
  return (
    <section id="stack" className="py-16 sm:py-24 lg:py-28 border-t border-subtle">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <SectionHeading
          index="04"
          label="Technical Skills"
          title={
            <>
              Languages &amp; tools I{' '}
              <span className="editorial-italic font-normal text-[1.12em]">build</span> with.
            </>
          }
        />

        {/* Animated Dual-Row Logo Marquee */}
        <ScrollReveal className="mb-10 space-y-2">
          <MarqueeStrip items={MARQUEE_ROW_1} direction="left" />
          <MarqueeStrip items={MARQUEE_ROW_2} direction="right" />
        </ScrollReveal>

        {/* Symmetric 7-Category Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STACK_CATEGORIES.map(({ title, subtitle, icon: Icon, items, fullWidth }, idx) => (
            <ScrollReveal
              key={title}
              delay={(idx % 2) * 0.05}
              className={fullWidth ? 'md:col-span-2' : ''}
            >
              <div className="card-surface rounded-2xl p-6 sm:p-7 h-full flex flex-col justify-start gap-5">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl border border-subtle bg-surface-muted text-fg shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-base sm:text-lg font-semibold text-fg tracking-[-0.015em]">
                      {title}
                    </h3>
                    <p className="text-xs text-fg-muted mt-0.5">{subtitle}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {items.map((tech) => (
                    <span
                      key={tech.name}
                      className="group/pill inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-subtle bg-bg text-xs font-mono text-fg-secondary hover:text-fg hover:border-strong hover:-translate-y-0.5 transition-all duration-200"
                    >
                      <TechLogo
                        src={tech.icon}
                        alt={tech.name}
                        invertInDark={tech.invertInDark}
                        size="w-3.5 h-3.5"
                      />
                      <span>{tech.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
});

TechStack.displayName = 'TechStack';

export default TechStack;
