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
    <div className={cn('inline-flex flex-wrap gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1', className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={cn(
              'relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
              active ? 'text-white' : 'text-slate-400 hover:text-slate-200',
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-lg bg-white/10 ring-1 ring-white/15"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {o.label}
              {o.count != null && <span className="text-[10px] text-slate-500">{o.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
