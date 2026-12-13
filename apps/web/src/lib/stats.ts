import {
  addDays,
  daysBetween,
  parseISODate,
  startOfWeek,
  toISODate,
  type CodingChallenge,
  type NetworkingEvent,
  type ProjectSession,
  type VideoIntro,
} from '@groundwork/shared';
import type { TrackingCategory } from './utils';

export interface Activity {
  date: string;
  minutes: number;
  category: TrackingCategory;
}

/** Flattens every timed record into one list of activities. */
export function toActivities(d: {
  projectSessions: ProjectSession[];
  challenges: CodingChallenge[];
  events: NetworkingEvent[];
  intros: VideoIntro[];
}): Activity[] {
  return [
    ...d.projectSessions.map((s) => ({ date: s.date, minutes: s.minutes, category: 'projects' as const })),
    ...d.challenges.map((c) => ({ date: c.date, minutes: c.minutes, category: 'coding' as const })),
    ...d.events.map((e) => ({ date: e.date, minutes: e.minutes, category: 'networking' as const })),
    ...d.intros.map((i) => ({ date: i.date, minutes: i.minutes, category: 'networking' as const })),
  ];
}

export interface WeekBucket {
  label: string;
  start: Date;
  projects: number;
  coding: number;
  networking: number;
  total: number;
}

/** Hours per category for each of the last `weeks` weeks (oldest first, current week last). */
export function weeklyHours(activities: Activity[], weeks = 12, today = new Date()): WeekBucket[] {
  const first = startOfWeek(addDays(today, -7 * (weeks - 1)));
  const buckets: WeekBucket[] = Array.from({ length: weeks }, (_, i) => {
    const start = addDays(first, i * 7);
    return {
      label: start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      start,
      projects: 0,
      coding: 0,
      networking: 0,
      total: 0,
    };
  });
  for (const a of activities) {
    const idx = Math.floor(daysBetween(first, parseISODate(a.date)) / 7);
    if (idx < 0 || idx >= weeks) continue;
    buckets[idx][a.category] += a.minutes / 60;
    buckets[idx].total += a.minutes / 60;
  }
  const round = (n: number) => Math.round(n * 10) / 10;
  return buckets.map((b) => ({ ...b, projects: round(b.projects), coding: round(b.coding), networking: round(b.networking), total: round(b.total) }));
}

/** Counts (or sums) items per week for the last `weeks` weeks. */
export function weeklySeries<T extends { date: string }>(
  items: T[],
  value: (item: T) => number,
  weeks = 12,
  today = new Date(),
) {
  const first = startOfWeek(addDays(today, -7 * (weeks - 1)));
  const out = Array.from({ length: weeks }, (_, i) => ({
    label: addDays(first, i * 7).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    value: 0,
  }));
  for (const item of items) {
    const idx = Math.floor(daysBetween(first, parseISODate(item.date)) / 7);
    if (idx >= 0 && idx < weeks) out[idx].value += value(item);
  }
  return out;
}

/** Total minutes per day, keyed by ISO date. */
export function dailyMinutes(activities: Activity[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const a of activities) map.set(a.date, (map.get(a.date) ?? 0) + a.minutes);
  return map;
}

/** Items dated within the current week (Monday–today), or `offset` weeks back. */
export function inWeek<T extends { date: string }>(items: T[], offset = 0, today = new Date()): T[] {
  const start = addDays(startOfWeek(today), -7 * offset);
  const end = addDays(start, 7);
  return items.filter((i) => {
    const d = parseISODate(i.date);
    return d >= start && d < end;
  });
}

export const sum = <T>(items: T[], fn: (i: T) => number) => items.reduce((acc, i) => acc + fn(i), 0);

/** Consecutive days (ending today, or yesterday if nothing yet today) with at least one solved problem. */
export function codingStreak(challenges: CodingChallenge[], today = new Date()): number {
  const days = new Set(challenges.filter((c) => c.solved).map((c) => c.date));
  let cursor = days.has(toISODate(today)) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(toISODate(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/** Percent change from `prev` to `curr`, or null when there's nothing to compare. */
export function percentChange(curr: number, prev: number): number | null {
  if (prev === 0) return curr === 0 ? 0 : null;
  return Math.round(((curr - prev) / prev) * 100);
}

export const byDateDesc = <T extends { date: string }>(a: T, b: T) => b.date.localeCompare(a.date);
