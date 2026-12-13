import { animate } from 'motion/react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Card } from './Card';

/** Counts up from the previous value whenever `value` changes. */
export function AnimatedNumber({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  useEffect(() => {
    const controls = animate(prev.current, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = v.toLocaleString(undefined, { maximumFractionDigits: decimals, minimumFractionDigits: decimals });
      },
    });
    prev.current = value;
    return () => controls.stop();
  }, [value, decimals]);
  return <span ref={ref}>{(0).toFixed(decimals)}</span>;
}

export function StatCard({
  label,
  value,
  decimals,
  suffix,
  icon,
  accent = 'text-indigo-300 bg-indigo-400/10',
  change,
  hint,
  delay,
}: {
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  icon: ReactNode;
  accent?: string;
  /** Percent change vs. the previous period. */
  change?: number | null;
  hint?: ReactNode;
  delay?: number;
}) {
  return (
    <Card delay={delay} className="group relative overflow-hidden" whileHover={{ y: -3 }}>
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/[0.03] transition-transform duration-500 group-hover:scale-150" />
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className={cn('grid h-8 w-8 place-items-center rounded-lg', accent)}>{icon}</span>
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-3xl font-bold tracking-tight text-white tabular-nums">
          <AnimatedNumber value={value} decimals={decimals} />
        </span>
        {suffix && <span className="text-sm text-slate-400">{suffix}</span>}
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {change != null && (
          <span className={cn('inline-flex items-center gap-1 font-medium', change >= 0 ? 'text-emerald-300' : 'text-rose-300')}>
            {change >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {change > 0 ? '+' : ''}
            {change}%
          </span>
        )}
        {hint && <span className="text-slate-500">{hint}</span>}
      </div>
    </Card>
  );
}
