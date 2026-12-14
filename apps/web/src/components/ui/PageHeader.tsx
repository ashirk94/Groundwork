import { motion } from 'motion/react';
import type { ReactNode } from 'react';

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && (
          <motion.p
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="label-tech mb-2 flex items-center gap-2.5 text-indigo-300"
          >
            {/* A short dimension line with end ticks. */}
            <span className="relative h-px w-8 bg-indigo-400 before:absolute before:-top-1 before:left-0 before:h-2 before:w-px before:bg-indigo-400 after:absolute after:-top-1 after:right-0 after:h-2 after:w-px after:bg-indigo-400" />
            {eyebrow}
          </motion.p>
        )}
        <h1 className="font-display text-3xl font-bold uppercase tracking-[0.06em] text-slate-50 md:text-4xl">
          {title}
        </h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
