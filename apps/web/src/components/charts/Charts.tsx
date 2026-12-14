import { addDays, startOfWeek, toISODate } from '@groundwork/shared';
import { motion } from 'motion/react';
import { useId } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { WeekBucket } from '@/lib/stats';
import { CATEGORY, cn, formatMinutes } from '@/lib/utils';

const axis = { stroke: '#9db6d9', fontSize: 13, fontFamily: 'var(--font-mono)', tickLine: false, axisLine: false } as const;
const grid = <CartesianGrid strokeDasharray="2 4" stroke="rgb(208 223 242 / 0.14)" vertical={false} />;
const tooltipStyle = {
  contentStyle: {
    background: '#050b15',
    border: '1px solid rgb(208 223 242 / 0.35)',
    borderRadius: 0,
    fontSize: 13,
    fontFamily: 'var(--font-mono)',
    boxShadow: 'none',
  },
  labelStyle: { color: '#d0dff2', fontWeight: 600, marginBottom: 4 },
  itemStyle: { padding: 0 },
  cursor: { fill: 'rgb(255 255 255 / 0.04)' },
};

/**
 * Stacked weekly hours across the three tracking categories, drawn like sections on a
 * blueprint: each layer is outlined in its colour and filled with diagonal hatching, so a
 * week reads as foundation layers stacked on each other.
 */
export function WeeklyHoursChart({ data, height = 260 }: { data: WeekBucket[]; height?: number }) {
  const keys = ['projects', 'coding', 'networking'] as const;
  const id = useId().replace(/:/g, '');
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
        <defs>
          {keys.map((k, i) => (
            <pattern key={k} id={`${id}-hatch-${k}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform={`rotate(${[45, -45, 90][i]})`}>
              <rect width="6" height="6" fill={CATEGORY[k].hex} fillOpacity={0.18} />
              <line x1="0" y1="0" x2="0" y2="6" stroke={CATEGORY[k].hex} strokeWidth="2" strokeOpacity={0.85} />
            </pattern>
          ))}
        </defs>
        {grid}
        <XAxis dataKey="label" {...axis} interval="preserveStartEnd" />
        <YAxis {...axis} unit="h" />
        <Tooltip {...tooltipStyle} formatter={(v, name) => [`${v} h`, CATEGORY[name as (typeof keys)[number]]?.label ?? name]} />
        {keys.map((k, i) => (
          <Bar
            key={k}
            dataKey={k}
            stackId="a"
            fill={`url(#${id}-hatch-${k})`}
            stroke={CATEGORY[k].hex}
            strokeWidth={1.25}
            animationDuration={900}
            animationBegin={i * 120}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ChartLegend({ items }: { items: { label: string; color: string; value?: string }[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-1.5 text-xs text-slate-400">
          <span className="h-2.5 w-2.5 border" style={{ borderColor: i.color, background: `${i.color}40` }} />
          {i.label}
          {i.value && <span className="font-medium text-slate-200">{i.value}</span>}
        </span>
      ))}
    </div>
  );
}

/** Donut chart with a big number in the middle. */
export function DonutChart({
  data,
  centerLabel,
  centerValue,
  height = 200,
}: {
  data: { name: string; value: number; color: string }[];
  centerLabel: string;
  centerValue: string | number;
  height?: number;
}) {
  const hasData = data.some((d) => d.value > 0);
  return (
    <div className="relative" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={hasData ? data : [{ name: 'None', value: 1, color: 'rgb(255 255 255 / 0.06)' }]}
            dataKey="value"
            nameKey="name"
            innerRadius="68%"
            outerRadius="92%"
            paddingAngle={hasData ? 3 : 0}
            stroke="none"
            cornerRadius={6}
            animationDuration={900}
          >
            {(hasData ? data : [{ color: 'rgb(255 255 255 / 0.06)' }]).map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Pie>
          {hasData && <Tooltip {...tooltipStyle} />}
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-white tabular-nums">{centerValue}</span>
        <span className="text-[0.75rem] text-slate-400">{centerLabel}</span>
      </div>
    </div>
  );
}

/** Smooth area chart for a single weekly series. */
export function TrendChart({
  data,
  color,
  unit,
  name,
  height = 200,
}: {
  data: { label: string; value: number }[];
  color: string;
  unit?: string;
  name: string;
  height?: number;
}) {
  const gradientId = `trend-${color.replace('#', '')}`;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.45} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        {grid}
        <XAxis dataKey="label" {...axis} interval="preserveStartEnd" />
        <YAxis {...axis} allowDecimals={false} unit={unit} />
        <Tooltip {...tooltipStyle} cursor={{ stroke: 'rgb(255 255 255 / 0.15)' }} formatter={(v) => [`${v}${unit ?? ''}`, name]} />
        <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2.5} fill={`url(#${gradientId})`} animationDuration={1000} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Horizontal bars, e.g. hours per project. */
export function HorizontalBars({
  data,
  unit = '',
  height,
}: {
  data: { name: string; value: number; color: string }[];
  unit?: string;
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height ?? Math.max(120, data.length * 44)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="name" {...axis} width={120} tick={{ fill: '#c0d2ea', fontSize: 12 }} />
        <Tooltip {...tooltipStyle} formatter={(v) => [`${v}${unit}`, '']} separator="" />
        <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={18} animationDuration={900} label={{ position: 'right', fill: '#9db6d9', fontSize: 13, formatter: (v: unknown) => `${v}${unit}` }}>
          {data.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/** GitHub-style contribution grid: one column per week, one row per weekday. */
/** Four solid shades from deep blue to white ink, like pencil pressing harder on a blueprint. */
const HEATMAP_INK = ['#1f4f86', '#2f78b8', '#6fbbea', '#e6f4ff'] as const;

export function ActivityHeatmap({
  minutesByDay,
  weeks = 16,
  shades = HEATMAP_INK,
}: {
  minutesByDay: Map<string, number>;
  weeks?: number;
  /** Colours for activity levels 1–4. */
  shades?: readonly string[];
}) {
  const today = new Date();
  const first = startOfWeek(addDays(today, -7 * (weeks - 1)));
  const todayISO = toISODate(today);
  const level = (m: number) => (m === 0 ? 0 : m < 30 ? 1 : m < 90 ? 2 : m < 180 ? 3 : 4);

  const columns = Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = addDays(first, w * 7 + d);
      const iso = toISODate(date);
      return { iso, date, minutes: minutesByDay.get(iso) ?? 0, future: iso > todayISO };
    }),
  );

  return (
    <div>
      <div className="flex gap-2">
        <div className="hidden flex-col justify-between py-0.5 text-[0.6875rem] text-slate-500 sm:flex">
          <span>Mon</span>
          <span>Thu</span>
          <span>Sun</span>
        </div>
        <div className="grid flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
          {columns.map((col, w) => (
            <div key={w} className="grid grid-rows-7 gap-1">
              {col.map((cell, d) => (
                <motion.div
                  key={cell.iso}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: cell.future ? 0.15 : 1, scale: 1 }}
                  transition={{ delay: (w * 7 + d) * 0.004, duration: 0.3 }}
                  whileHover={{ scale: 1.35 }}
                  title={`${cell.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}: ${cell.minutes ? formatMinutes(cell.minutes) : 'no activity'}`}
                  className={cn('aspect-square rounded-[4px] bg-white/[0.05]', cell.iso === todayISO && 'ring-1 ring-white/60')}
                  style={level(cell.minutes) ? { backgroundColor: shades[level(cell.minutes) - 1] } : undefined}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[0.6875rem] text-slate-500">
        Less
        <span className="h-2.5 w-2.5 rounded-[3px] bg-white/[0.05]" />
        {shades.map((c) => (
          <span key={c} className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: c }} />
        ))}
        More
      </div>
    </div>
  );
}

