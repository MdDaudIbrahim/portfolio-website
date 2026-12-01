import { memo, useState } from 'react';
import {
  Code2,
  Database,
  BrainCircuit,
  Terminal,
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
  { name: 'C++', icon: `${DEVICON}/cplusplus/cplusplus-original.svg` },
  { name: 'Java', icon: `${DEVICON}/java/java-original.svg` },
  { name: 'Python', icon: `${DEVICON}/python/python-original.svg` },
  { name: 'R', icon: `${DEVICON}/r/r-original.svg` },
  { name: 'JavaScript', icon: `${DEVICON}/javascript/javascript-original.svg` },
  { name: 'TypeScript', icon: `${DEVICON}/typescript/typescript-original.svg` },
  { name: 'React.js', icon: `${DEVICON}/react/react-original.svg` },
  { name: 'Next.js', icon: `${DEVICON}/nextjs/nextjs-original.svg`, invertInDark: true },
  { name: 'Node.js', icon: `${DEVICON}/nodejs/nodejs-original.svg` },
  { name: 'Tailwind CSS', icon: `${DEVICON}/tailwindcss/tailwindcss-original.svg` },
];

const MARQUEE_ROW_2: TechItem[] = [
  { name: 'PyTorch', icon: `${DEVICON}/pytorch/pytorch-original.svg` },
  { name: 'OpenCV', icon: `${DEVICON}/opencv/opencv-original.svg` },
  { name: 'Pandas', icon: `${DEVICON}/pandas/pandas-original.svg` },
  { name: 'NumPy', icon: `${DEVICON}/numpy/numpy-original.svg` },
  { name: 'MongoDB', icon: `${DEVICON}/mongodb/mongodb-original.svg` },
  { name: 'MySQL', icon: `${DEVICON}/mysql/mysql-original.svg` },
  { name: 'Supabase', icon: `${DEVICON}/supabase/supabase-original.svg` },
  { name: 'Firebase', icon: `${DEVICON}/firebase/firebase-original.svg` },
  { name: 'Oracle', icon: `${DEVICON}/oracle/oracle-original.svg` },
  { name: 'Docker', icon: `${DEVICON}/docker/docker-original.svg` },
  { name: 'Linux', icon: `${DEVICON}/linux/linux-original.svg` },
  { name: 'Git', icon: `${DEVICON}/git/git-original.svg` },
  { name: 'MATLAB', icon: `${DEVICON}/matlab/matlab-original.svg` },
];

const STACK_CATEGORIES: StackCategory[] = [
  {
    title: 'Programming Languages',
    subtitle: 'Core languages across software engineering, databases, and statistical computing',
    icon: Terminal,
    items: [
      { name: 'C', icon: `${DEVICON}/c/c-original.svg` },
      { name: 'C++', icon: `${DEVICON}/cplusplus/cplusplus-original.svg` },
      { name: 'Java', icon: `${DEVICON}/java/java-original.svg` },
      { name: 'Python', icon: `${DEVICON}/python/python-original.svg` },
      { name: 'R', icon: `${DEVICON}/r/r-original.svg` },
      { name: 'JavaScript', icon: `${DEVICON}/javascript/javascript-original.svg` },
      { name: 'TypeScript', icon: `${DEVICON}/typescript/typescript-original.svg` },
      { name: 'SQL', icon: `${DEVICON}/postgresql/postgresql-original.svg` },
      { name: 'PL/SQL', icon: `${DEVICON}/oracle/oracle-original.svg` },
    ],
  },
  {
    title: 'Web Development',
    subtitle: 'Modern frontend architecture, server APIs, and authentication',
    icon: Code2,
    items: [
      { name: 'React.js', icon: `${DEVICON}/react/react-original.svg` },
      { name: 'Next.js', icon: `${DEVICON}/nextjs/nextjs-original.svg`, invertInDark: true },
      { name: 'Node.js', icon: `${DEVICON}/nodejs/nodejs-original.svg` },
      { name: 'REST APIs' },
      { name: 'JWT' },
      { name: 'HTML5', icon: `${DEVICON}/html5/html5-original.svg` },
      { name: 'CSS3', icon: `${DEVICON}/css3/css3-original.svg` },
      { name: 'Tailwind CSS', icon: `${DEVICON}/tailwindcss/tailwindcss-original.svg` },
    ],
  },
  {
    title: 'Databases',
    subtitle: 'Relational, document, and cloud-hosted data stores',
    icon: Database,
    items: [
      { name: 'MongoDB', icon: `${DEVICON}/mongodb/mongodb-original.svg` },
      { name: 'MySQL', icon: `${DEVICON}/mysql/mysql-original.svg` },
      { name: 'Supabase', icon: `${DEVICON}/supabase/supabase-original.svg` },
      { name: 'Firebase', icon: `${DEVICON}/firebase/firebase-original.svg` },
      { name: 'Oracle', icon: `${DEVICON}/oracle/oracle-original.svg` },
    ],
  },
  {
    title: 'ML, Data Science & Computer Vision',
    subtitle: 'Deep learning, computer vision, statistical analysis, and visual exploration',
    icon: BarChart3,
    items: [
      { name: 'PyTorch', icon: `${DEVICON}/pytorch/pytorch-original.svg` },
      { name: 'Torchvision' },
      { name: 'OpenCV', icon: `${DEVICON}/opencv/opencv-original.svg` },
      { name: 'Pandas', icon: `${DEVICON}/pandas/pandas-original.svg` },
      { name: 'NumPy', icon: `${DEVICON}/numpy/numpy-original.svg` },
      { name: 'Matplotlib', icon: `${DEVICON}/matplotlib/matplotlib-original.svg` },
      { name: 'Seaborn' },
      { name: 'ggplot2' },
      { name: 'RStudio', icon: `${DEVICON}/rstudio/rstudio-original.svg` },
    ],
  },
  {
    title: 'AI & Generative AI',
    subtitle: 'LLM integration, retrieval pipelines, prompt design, and local model runtimes',
    icon: BrainCircuit,
    items: [
      { name: 'LLMs' },
      { name: 'Prompt Engineering' },
      { name: 'RAG' },
      { name: 'AI API Integration' },
      { name: 'Hugging Face' },
      { name: 'Ollama' },
      { name: 'LM Studio' },
    ],
  },
  {
    title: 'Tools & Platforms',
    subtitle: 'Version control, containerization, scientific tooling, and operational reporting',
    icon: Wrench,
    items: [
      { name: 'Git', icon: `${DEVICON}/git/git-original.svg` },
      { name: 'GitHub', icon: `${DEVICON}/github/github-original.svg`, invertInDark: true },
      { name: 'VS Code', icon: `${DEVICON}/vscode/vscode-original.svg` },
      { name: 'Linux', icon: `${DEVICON}/linux/linux-original.svg` },
      { name: 'Jupyter Notebook', icon: `${DEVICON}/jupyter/jupyter-original.svg` },
      { name: 'Docker', icon: `${DEVICON}/docker/docker-original.svg` },
      { name: 'MATLAB', icon: `${DEVICON}/matlab/matlab-original.svg` },
      { name: 'Microsoft Excel' },
      { name: 'Antigravity' },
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
