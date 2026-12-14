import { motion } from 'motion/react';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Pill-style tabs/filter with a sliding highlight. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode; count?: number }[];
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn('inline-flex flex-wrap gap-1 border border-slate-300/25 bg-slate-950/50 p-1', className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={cn(
              'relative px-3 py-1.5 font-mono text-[0.75rem] uppercase tracking-wider transition-colors',
              active ? 'text-slate-950' : 'text-slate-400 hover:text-slate-100',
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 bg-indigo-400"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {o.label}
              {o.count != null && <span className={cn('text-[0.6875rem]', active ? 'text-slate-800' : 'text-slate-500')}>{o.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
