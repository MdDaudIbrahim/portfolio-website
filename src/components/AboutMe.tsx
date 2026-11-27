import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, Cpu, LineChart, Layers } from 'lucide-react';
import { ScrollReveal, SectionHeading } from './ScrollReveal';

const FOCUS_PILLARS = [
  {
    icon: Layers,
    label: 'Full-Stack',
    value: 'React.js, Next.js, TypeScript, Node.js, NestJS, Supabase & Firebase',
  },
  {
    icon: Cpu,
    label: 'AI / Machine Learning',
    value: 'Machine Learning, Deep Learning, Data Science, XAI & LLM Integration',
  },
  {
    icon: LineChart,
    label: 'Data & Visualization',
    value: 'Data Analysis, EDA, Recharts & operational reporting',
  },
  {
    icon: Compass,
    label: 'Open To',
    value: 'Full-Stack, Data Science, Data Analyst & AI/ML Roles',
  },
];

const AboutMe = memo(() => {
  return (
    <section id="about" className="py-16 sm:py-24 lg:py-28 border-t border-subtle">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <SectionHeading
          index="01"
          label="About"
          title={
            <>
              Engineering with{' '}
              <span className="editorial-italic font-normal text-[1.12em]">clarity</span> and
              discipline.
            </>
          }
        />

        {/* Asymmetric 2-Card Editorial Bento */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <ScrollReveal className="lg:col-span-7" delay={0.04}>
            <div className="card-surface rounded-2xl p-7 sm:p-8 h-full flex flex-col justify-between gap-6">
              <div className="space-y-4 text-[15px] text-fg-secondary leading-[1.75]">
                <p>
                  I&apos;m <span className="text-fg font-medium">Md. Daud Ibrahim</span>, a
                  Computer Science &amp; Engineering undergraduate at AIUB in Dhaka. I care about
                  building clean, dependable software end-to-end—from sharp, responsive interfaces to
                  structured backend APIs and relational databases.
                </p>
                <p>
                  My core interests span{' '}
                  <span className="text-fg font-medium">Full-Stack Development</span>,{' '}
                  <span className="text-fg font-medium">Data Science</span>,{' '}
                  <span className="text-fg font-medium">Machine Learning</span>, and{' '}
                  <span className="text-fg font-medium">Data Analysis</span>—turning raw data and
                  practical AI models into clean, dependable software, while gradually learning
                  quantitative finance on the side.
                </p>
              </div>

              <div className="pt-3 border-t border-subtle">
                <Link
                  to="/resume"
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-fg hover:opacity-75 transition-opacity group"
                >
                  <span>Read full background &amp; printable CV</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-5" delay={0.1}>
            <div className="card-surface rounded-2xl p-7 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-subtle">
                  <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-fg">
                    Currently
                  </h3>
                  <span className="font-mono text-[11px] text-fg-muted inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Active
                  </span>
                </div>

                <div className="space-y-4">
                  {FOCUS_PILLARS.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-accent-soft border border-subtle text-accent shrink-0 mt-0.5">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-muted">
                          {label}
                        </div>
                        <div className="text-[13px] text-fg-secondary leading-snug mt-0.5">
                          {value}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
});

AboutMe.displayName = 'AboutMe';

export default AboutMe;
