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
            className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300"
          >
            {eyebrow}
          </motion.p>
        )}
        <h1 className="bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text pb-1.5 text-3xl font-bold tracking-tight text-transparent md:text-4xl">
          {title}
        </h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
