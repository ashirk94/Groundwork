import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const VARIANTS = {
  primary: 'bg-indigo-400 font-semibold text-slate-950 hover:bg-indigo-300',
  secondary: 'border border-slate-300/40 bg-slate-950/40 text-slate-100 hover:border-slate-100 hover:bg-slate-100/[0.06]',
  ghost: 'text-slate-400 hover:bg-white/5 hover:text-slate-100',
  danger: 'text-slate-500 hover:bg-rose-500/10 hover:text-rose-300',
} as const;

const SIZES = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 font-mono text-[0.6875rem] uppercase tracking-[0.1em]',
  md: 'h-9 gap-2 rounded-lg px-3.5 font-mono text-[0.75rem] uppercase tracking-[0.1em]',
  icon: 'h-8 w-8 rounded-lg',
} as const;

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ComponentProps<'button'> & { variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES }) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
}
