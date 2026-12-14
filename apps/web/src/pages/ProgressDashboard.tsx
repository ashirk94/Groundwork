import { addDays, DIFFICULTY_LABELS, EVENT_TYPE_LABELS, PLATFORM_LABELS, toISODate } from '@groundwork/shared';
import { motion } from 'motion/react';
import { ArrowUpRight, Clock, Flame, FolderKanban, MessageSquare, Plus, Terminal, Trophy, Users, Video } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ActivityHeatmap, ChartLegend, DonutChart, WeeklyHoursChart } from '@/components/charts/Charts';
import { ChallengeForm } from '@/components/forms/CodingForms';
import { LinkedInForm } from '@/components/forms/NetworkingForms';
import { ProjectSessionForm } from '@/components/forms/ProjectForms';
import { Card, CardHeader } from '@/components/ui/Card';
import { IconBubble } from '@/components/ui/ListRow';
import { ModalButton } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { useAllData } from '@/lib/hooks';
import { byDateDesc, codingStreak, dailyMinutes, inWeek, percentChange, sum, toActivities, weeklyHours } from '@/lib/stats';
import { CATEGORY, cn, formatDate, formatMinutes, type TrackingCategory } from '@/lib/utils';

interface FeedItem {
  id: string;
  date: string;
  category: TrackingCategory;
  icon: ReactNode;
  title: string;
  meta: string;
}

export function ProgressDashboard() {
  const d = useAllData();

  const s = useMemo(() => {
    const activities = toActivities(d);
    const weeks = weeklyHours(activities, 12);
    const [prev, curr] = weeks.slice(-2);
    const solved = d.challenges.filter((c) => c.solved);
    const outreach = (offset: number) =>
      sum(inWeek(d.linkedin, offset), (l) => l.messagesSent) + inWeek(d.intros, offset).length;
    const projectHours = new Map<string, number>();
    for (const ps of inWeek(d.projectSessions)) projectHours.set(ps.projectId, (projectHours.get(ps.projectId) ?? 0) + ps.minutes);
    const topProjectId = [...projectHours.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];

    const feed: FeedItem[] = [
      ...d.challenges.map((c) => ({
        id: c.id, date: c.date, category: 'coding' as const, icon: <Terminal size={15} />,
        title: `${c.solved ? 'Solved' : 'Attempted'} ${c.title}`,
        meta: `${PLATFORM_LABELS[c.platform]} · ${DIFFICULTY_LABELS[c.difficulty]} · ${formatMinutes(c.minutes)}`,
      })),
      ...d.projectSessions.map((p) => ({
        id: p.id, date: p.date, category: 'projects' as const, icon: <FolderKanban size={15} />,
        title: d.projects.find((x) => x.id === p.projectId)?.title ?? 'Project work',
        meta: `${formatMinutes(p.minutes)}${p.notes ? ` · ${p.notes}` : ''}`,
      })),
      ...d.events.map((e) => ({
        id: e.id, date: e.date, category: 'networking' as const, icon: <Users size={15} />,
        title: e.name, meta: `${EVENT_TYPE_LABELS[e.type]} · ${formatMinutes(e.minutes)} · ${e.contactsMade} contacts`,
      })),
      ...d.intros.map((i) => ({
        id: i.id, date: i.date, category: 'networking' as const, icon: <Video size={15} />,
        title: `Video intro with ${i.contactName}`, meta: `${i.role ? `${i.role}, ` : ''}${i.company} · ${formatMinutes(i.minutes)}`,
      })),
      ...d.linkedin.map((l) => ({
        id: l.id, date: l.date, category: 'networking' as const, icon: <MessageSquare size={15} />,
        title: `Sent ${l.messagesSent} LinkedIn message${l.messagesSent === 1 ? '' : 's'}`, meta: `${l.repliesReceived} replies`,
      })),
    ]
      .sort(byDateDesc)
      .slice(0, 9);

    return {
      weeks,
      curr,
      prev,
      heat: dailyMinutes(activities),
      solvedThisWeek: inWeek(solved).length,
      solvedLastWeek: inWeek(solved, 1).length,
      solvedTotal: solved.length,
      outreachThisWeek: outreach(0),
      outreachLastWeek: outreach(1),
      streak: codingStreak(d.challenges),
      feed,
      networking: {
        eventsThisMonth: d.events.filter((e) => e.date >= toISODate(addDays(new Date(), -30))).length,
        messagesThisWeek: sum(inWeek(d.linkedin), (l) => l.messagesSent),
        intros: d.intros.length,
      },
      coding: {
        byDifficulty: (['easy', 'medium', 'hard'] as const).map((k) => ({ k, n: solved.filter((c) => c.difficulty === k).length })),
      },
      projects: {
        active: d.projects.filter((p) => p.status === 'in_progress').length,
        top: d.projects.find((p) => p.id === topProjectId),
        topMinutes: topProjectId ? projectHours.get(topProjectId) ?? 0 : 0,
      },
    };
  }, [d]);

  const weekTotal = s.curr?.total ?? 0;
  const donutData = (['projects', 'coding', 'networking'] as const).map((k) => ({ name: CATEGORY[k].label, value: s.curr?.[k] ?? 0, color: CATEGORY[k].hex }));

  return (
    <div>
      <PageHeader
        eyebrow="Momentum"
        title="Progress"
        description="The work behind your job search: hours coding, building and networking, week by week."
        actions={
          <>
            <ModalButton label="Log challenge problem" variant="secondary" icon={<Plus size={15} />} title="Log a coding challenge problem">
              {(close) => <ChallengeForm onDone={close} />}
            </ModalButton>
            <ModalButton label="Log LinkedIn messages" variant="secondary" icon={<Plus size={15} />} title="Log LinkedIn messages">
              {(close) => <LinkedInForm onDone={close} />}
            </ModalButton>
            <ModalButton label="Log project time" icon={<Plus size={15} />} title="Log time on a project">
              {(close) => <ProjectSessionForm onDone={close} />}
            </ModalButton>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Hours this week" value={weekTotal} decimals={1} suffix="h" icon={<Clock size={16} />} change={percentChange(weekTotal, s.prev?.total ?? 0)} hint="vs last week" delay={0} />
        <StatCard label="Problems solved" value={s.solvedThisWeek} suffix="this week" icon={<Trophy size={16} />} accent="text-cyan-300 bg-cyan-400/10" change={percentChange(s.solvedThisWeek, s.solvedLastWeek)} hint={`${s.solvedTotal} total`} delay={0.05} />
        <StatCard label="Outreach this week" value={s.outreachThisWeek} suffix="contacts" icon={<MessageSquare size={16} />} accent="text-emerald-300 bg-emerald-400/10" change={percentChange(s.outreachThisWeek, s.outreachLastWeek)} hint="messages + calls" delay={0.1} />
        <StatCard label="Coding streak" value={s.streak} suffix={s.streak === 1 ? 'day' : 'days'} icon={<Flame size={16} />} accent="text-orange-300 bg-orange-400/10" hint="days in a row with a solve" delay={0.15} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" delay={0.1}>
          <CardHeader title="Weekly hours" subtitle="Last 12 weeks, by category" action={<ChartLegend items={(['projects', 'coding', 'networking'] as const).map((k) => ({ label: CATEGORY[k].label, color: CATEGORY[k].hex }))} />} />
          <WeeklyHoursChart data={s.weeks} />
        </Card>
        <Card delay={0.15}>
          <CardHeader title="This week" subtitle="Where your time went" />
          <DonutChart data={donutData} centerValue={`${weekTotal}h`} centerLabel="this week" />
          <div className="mt-4 space-y-2">
            {donutData.map((x) => (
              <div key={x.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-400">
                  <span className="h-2 w-2 rounded-full" style={{ background: x.color }} />
                  {x.name}
                </span>
                <span className="font-medium text-slate-200 tabular-nums">{x.value}h</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <CategoryCard to="/networking" category="networking" icon={<Users size={18} />} delay={0.2}
          stats={[
            { label: 'Events, last 30 days', value: s.networking.eventsThisMonth },
            { label: 'LinkedIn messages this week', value: s.networking.messagesThisWeek },
            { label: 'Video intros', value: s.networking.intros },
          ]}
        />
        <CategoryCard to="/coding" category="coding" icon={<Terminal size={18} />} delay={0.25}
          stats={s.coding.byDifficulty.map(({ k, n }) => ({ label: `${DIFFICULTY_LABELS[k]} solved`, value: n }))}
        />
        <CategoryCard to="/projects" category="projects" icon={<FolderKanban size={18} />} delay={0.3}
          stats={[
            { label: 'Active projects', value: s.projects.active },
            { label: 'Hours this week', value: s.curr?.projects ?? 0 },
            { label: s.projects.top ? `Top: ${s.projects.top.title}` : 'Top project', value: s.projects.top ? formatMinutes(s.projects.topMinutes) : '—' },
          ]}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3" delay={0.3}>
          <CardHeader title="Activity" subtitle="Total time logged per day, last 16 weeks" />
          <ActivityHeatmap minutesByDay={s.heat} />
        </Card>
        <Card className="lg:col-span-2" delay={0.35}>
          <CardHeader title="Recent activity" />
          <ul className="-mx-2 space-y-0.5">
            {s.feed.map((f, i) => (
              <motion.li
                key={f.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.04 }}
                className="flex items-center gap-3 rounded-lg px-2 py-1.5"
              >
                <IconBubble className={cn('h-8 w-8 rounded-lg', CATEGORY[f.category].bg, CATEGORY[f.category].text)}>{f.icon}</IconBubble>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm text-slate-200">{f.title}</div>
                  <div className="truncate text-[11px] text-slate-500">{f.meta}</div>
                </div>
                <span className="shrink-0 text-[11px] text-slate-500">{formatDate(f.date, { month: 'short', day: 'numeric' })}</span>
              </motion.li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function CategoryCard({
  to,
  category,
  icon,
  stats,
  delay,
}: {
  to: string;
  category: TrackingCategory;
  icon: ReactNode;
  stats: { label: string; value: ReactNode }[];
  delay: number;
}) {
  const c = CATEGORY[category];
  return (
    <Card delay={delay} className="group relative overflow-hidden p-0" whileHover={{ y: -4 }}>
      <Link to={to} className="block p-5">
        <div className="absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${c.hex}, transparent)` }} />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <IconBubble className={cn(c.bg, c.text)}>{icon}</IconBubble>
            <span className="text-sm font-semibold text-white">{c.label}</span>
          </div>
          <ArrowUpRight size={18} className="text-slate-500 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-3">
          {stats.map((st) => (
            <div key={st.label} className="min-w-0">
              <dd className="whitespace-nowrap text-lg font-bold text-white tabular-nums">{st.value}</dd>
              <dt className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500" title={st.label}>
                {st.label}
              </dt>
            </div>
          ))}
        </dl>
      </Link>
    </Card>
  );
}
