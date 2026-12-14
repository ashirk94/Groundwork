import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap border border-slate-300/30 px-1.5 py-0.5 font-mono text-[0.6875rem] uppercase tracking-wider text-slate-300',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return <span className="border border-slate-300/20 px-1.5 py-0.5 font-mono text-[0.75rem] text-slate-300">{children}</span>;
}
