import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delay = 0,
  y = 14,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.48, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-accent origin-left z-[60] pointer-events-none no-print"
      aria-hidden="true"
    />
  );
};

interface SectionHeadingProps {
  index: string;
  label: string;
  title: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  index,
  label,
  title,
  rightSlot,
}) => {
  return (
    <ScrollReveal className="mb-12">
      <div className="flex items-center gap-3 mb-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-muted">
          <span className="text-accent font-medium">{index}</span> — {label}
        </span>
        <span className="h-px flex-1 bg-[var(--border)]" aria-hidden="true" />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-[-0.03em] leading-[1.08] text-fg">
          {title}
        </h2>
        {rightSlot}
      </div>
    </ScrollReveal>
  );
};
