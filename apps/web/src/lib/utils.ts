import { parseISODate, type Accent, type JobCategory } from '@groundwork/shared';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export function formatMinutes(min: number): string {
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h}h ${m}m` : `${h}h`;
}

export const toHours = (min: number) => Math.round((min / 60) * 10) / 10;

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) {
  return parseISODate(iso).toLocaleDateString(undefined, opts);
}

export const formatMonthYear = (iso: string) => formatDate(iso, { month: 'short', year: 'numeric' });

/** "React, TypeScript , Node" → ["React", "TypeScript", "Node"] */
export const splitList = (s: string) =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

export const emptyToUndefined = (s: string | undefined) => (s && s.trim() ? s.trim() : undefined);

/** One color per tracking category, used everywhere (charts, badges, icons). */
export const CATEGORY = {
  networking: { label: 'Networking', hex: '#ff7b72', text: 'text-rose-300', bg: 'bg-rose-400/10', border: 'border-rose-400/30' },
  coding: { label: 'Coding Challenges', hex: '#6fd3ff', text: 'text-cyan-300', bg: 'bg-cyan-400/10', border: 'border-cyan-400/30' },
  projects: { label: 'Projects', hex: '#ffc83d', text: 'text-amber-300', bg: 'bg-amber-400/10', border: 'border-amber-400/30' },
} as const;
export type TrackingCategory = keyof typeof CATEGORY;

export const ACCENT: Record<Accent, { gradient: string; text: string; ring: string; hex: string; soft: string }> = {
  indigo: { gradient: 'from-slate-800 via-slate-800 to-indigo-500/45', text: 'text-indigo-300', ring: 'ring-indigo-400/40', hex: '#ffc83d', soft: 'bg-indigo-500/15' },
  violet: { gradient: 'from-slate-800 via-slate-800 to-violet-500/45', text: 'text-violet-300', ring: 'ring-violet-400/40', hex: '#b9a8ff', soft: 'bg-violet-500/15' },
  cyan: { gradient: 'from-slate-800 via-slate-800 to-cyan-500/45', text: 'text-cyan-300', ring: 'ring-cyan-400/40', hex: '#6fd3ff', soft: 'bg-cyan-500/15' },
  emerald: { gradient: 'from-slate-800 via-slate-800 to-emerald-500/45', text: 'text-emerald-300', ring: 'ring-emerald-400/40', hex: '#6fe3b8', soft: 'bg-emerald-500/15' },
  amber: { gradient: 'from-slate-800 via-slate-800 to-amber-500/45', text: 'text-amber-300', ring: 'ring-amber-400/40', hex: '#ffc83d', soft: 'bg-amber-500/15' },
  rose: { gradient: 'from-slate-800 via-slate-800 to-rose-500/45', text: 'text-rose-300', ring: 'ring-rose-400/40', hex: '#ff7b72', soft: 'bg-rose-500/15' },
};

export const JOB_CATEGORY_STYLE: Record<JobCategory, string> = {
  software_engineering: 'bg-indigo-400/15 text-indigo-300 border-indigo-400/30',
  qa: 'bg-violet-400/15 text-violet-300 border-violet-400/30',
  it_support: 'bg-sky-400/15 text-sky-300 border-sky-400/30',
  ai_training: 'bg-fuchsia-400/15 text-fuchsia-300 border-fuchsia-400/30',
  data: 'bg-amber-400/15 text-amber-300 border-amber-400/30',
  devops: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/30',
  other: 'bg-slate-400/15 text-slate-300 border-slate-400/30',
};

export const DIFFICULTY_STYLE = {
  easy: { text: 'text-emerald-300', bg: 'bg-emerald-400/15 border-emerald-400/30', hex: '#6fe3b8' },
  medium: { text: 'text-amber-300', bg: 'bg-amber-400/15 border-amber-400/30', hex: '#ffc83d' },
  hard: { text: 'text-rose-300', bg: 'bg-rose-400/15 border-rose-400/30', hex: '#ff7b72' },
} as const;

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

/** Short label for a badge: "Amazon Web Services" → "AWS", "CompTIA" → "CTIA", "ISTQB" → "ISTQB". */
export function badgeLabel(issuer: string) {
  const words = issuer.split(/[\s/]+/).filter((w) => /^[A-Za-z]/.test(w));
  if (words.length > 1) return words.slice(0, 3).map((w) => w[0].toUpperCase()).join('');
  const word = words[0] ?? issuer;
  const capitals = word.replace(/[^A-Z]/g, '');
  return capitals.length >= 2 && capitals.length <= 5 ? capitals : word.slice(0, 2).toUpperCase();
}

/** Months between two ISO dates (end defaults to today). */
export function monthsBetween(startISO: string, endISO: string | null) {
  const s = parseISODate(startISO);
  const e = endISO ? parseISODate(endISO) : new Date();
  return Math.max(1, (e.getFullYear() - s.getFullYear()) * 12 + e.getMonth() - s.getMonth() + 1);
}

export function formatDuration(months: number) {
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`].filter(Boolean).join(' ');
}
