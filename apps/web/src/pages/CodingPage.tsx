import { DIFFICULTIES, DIFFICULTY_LABELS, PLATFORM_LABELS, PLATFORMS, type Difficulty, type Platform } from '@groundwork/shared';
import { AnimatePresence } from 'motion/react';
import { CircleCheck, CircleDashed, Clock, ExternalLink, Flame, Plus, Timer, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DonutChart, HorizontalBars, TrendChart } from '@/components/charts/Charts';
import { ChallengeForm } from '@/components/forms/CodingForms';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState, IconBubble, ListRow } from '@/components/ui/ListRow';
import { ModalButton } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Segmented } from '@/components/ui/Segmented';
import { StatCard } from '@/components/ui/StatCard';
import { useCollection, useRemove } from '@/lib/hooks';
import { byDateDesc, codingStreak, sum, weeklySeries } from '@/lib/stats';
import { cn, DIFFICULTY_STYLE, formatDate, formatMinutes, toHours } from '@/lib/utils';

const PLATFORM_COLORS: Record<Platform, string> = {
  leetcode: '#ffc83d',
  hackerrank: '#6fe3b8',
  codewars: '#ff7b72',
  codesignal: '#ffc83d',
  other: '#86a5cf',
};

export function CodingPage() {
  const { data: challenges = [] } = useCollection('challenges');
  const remove = useRemove('challenges');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [platform, setPlatform] = useState<Platform | 'all'>('all');
  const [limit, setLimit] = useState(20);

  const s = useMemo(() => {
    const solved = challenges.filter((c) => c.solved);
    const minutes = sum(challenges, (c) => c.minutes);
    return {
      solved: solved.length,
      hours: toHours(minutes),
      avg: challenges.length ? Math.round(minutes / challenges.length) : 0,
      streak: codingStreak(challenges),
      byDifficulty: DIFFICULTIES.map((k) => ({ name: DIFFICULTY_LABELS[k], value: solved.filter((c) => c.difficulty === k).length, color: DIFFICULTY_STYLE[k].hex })),
      byPlatform: PLATFORMS.map((p) => ({ name: PLATFORM_LABELS[p], value: solved.filter((c) => c.platform === p).length, color: PLATFORM_COLORS[p] })).filter((x) => x.value > 0),
      weekly: weeklySeries(solved, () => 1),
    };
  }, [challenges]);

  const filtered = useMemo(
    () =>
      [...challenges]
        .filter((c) => (difficulty === 'all' || c.difficulty === difficulty) && (platform === 'all' || c.platform === platform))
        .sort(byDateDesc),
    [challenges, difficulty, platform],
  );
  const usedPlatforms = PLATFORMS.filter((p) => challenges.some((c) => c.platform === p));

  return (
    <div>
      <PageHeader
        eyebrow="Practice"
        title="Coding Challenges"
        description="LeetCode, HackerRank and other practice problems, with the time you spent on each."
        actions={
          <ModalButton label="Log challenge" icon={<Plus size={15} />} title="Log a coding challenge">
            {(close) => <ChallengeForm onDone={close} />}
          </ModalButton>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Problems solved" value={s.solved} icon={<Trophy size={16} />} accent="text-cyan-300 bg-cyan-400/10" hint={`${challenges.length} attempts`} />
        <StatCard label="Time practicing" value={s.hours} decimals={1} suffix="h" icon={<Clock size={16} />} accent="text-sky-300 bg-sky-400/10" delay={0.05} />
        <StatCard label="Avg. per problem" value={s.avg} suffix="min" icon={<Timer size={16} />} accent="text-violet-300 bg-violet-400/10" delay={0.1} />
        <StatCard label="Current streak" value={s.streak} suffix={s.streak === 1 ? 'day' : 'days'} icon={<Flame size={16} />} accent="text-slate-100 bg-slate-100/10" delay={0.15} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card delay={0.1}>
          <CardHeader title="Solved by difficulty" />
          <DonutChart data={s.byDifficulty} centerValue={s.solved} centerLabel="solved" />
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {s.byDifficulty.map((d) => (
              <div key={d.name} className="rounded-lg bg-white/[0.03] py-2">
                <div className="text-lg font-bold tabular-nums" style={{ color: d.color }}>{d.value}</div>
                <div className="text-[0.75rem] text-slate-500">{d.name}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="lg:col-span-2" delay={0.15}>
          <CardHeader title="Problems solved per week" subtitle="Last 12 weeks" />
          <TrendChart data={s.weekly} color="#6fd3ff" name="Solved" height={180} />
          <div className="mt-4 border-t border-white/5 pt-4">
            <div className="mb-2 text-xs font-medium text-slate-400">By platform</div>
            <HorizontalBars data={s.byPlatform} height={Math.max(60, s.byPlatform.length * 36)} />
          </div>
        </Card>
      </div>

      <Card className="mt-4" delay={0.2}>
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-sm font-semibold text-white">History</h2>
          <div className="flex flex-wrap gap-2">
            <Segmented
              value={difficulty}
              onChange={setDifficulty}
              options={[{ value: 'all' as const, label: 'All' }, ...DIFFICULTIES.map((d) => ({ value: d, label: DIFFICULTY_LABELS[d] }))]}
            />
            <Segmented
              value={platform}
              onChange={setPlatform}
              options={[{ value: 'all' as const, label: 'All platforms' }, ...usedPlatforms.map((p) => ({ value: p, label: PLATFORM_LABELS[p] }))]}
            />
          </div>
        </div>
        <ul className="-mx-2 space-y-0.5">
          <AnimatePresence initial={false} mode="popLayout">
            {filtered.slice(0, limit).map((c) => (
              <ListRow
                key={c.id}
                icon={
                  <IconBubble className={c.solved ? 'bg-emerald-400/10 text-emerald-300' : 'bg-slate-400/10 text-slate-400'}>
                    {c.solved ? <CircleCheck size={16} /> : <CircleDashed size={16} />}
                  </IconBubble>
                }
                title={
                  <span className="inline-flex items-center gap-2">
                    {c.title}
                    {c.url && (
                      <a href={c.url} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-cyan-300" aria-label="Open problem">
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </span>
                }
                meta={`${PLATFORM_LABELS[c.platform]} · ${formatDate(c.date)}${c.topics.length ? ` · ${c.topics.join(', ')}` : ''}`}
                right={
                  <div className="flex items-center gap-2">
                    <span className={cn('rounded-full border px-2 py-0.5 text-[0.75rem] font-medium', DIFFICULTY_STYLE[c.difficulty].bg, DIFFICULTY_STYLE[c.difficulty].text)}>
                      {DIFFICULTY_LABELS[c.difficulty]}
                    </span>
                    <span className="w-14 text-right text-xs text-slate-400 tabular-nums">{formatMinutes(c.minutes)}</span>
                  </div>
                }
                edit={{ title: 'Edit coding challenge', form: (close) => <ChallengeForm initial={c} onDone={close} /> }}
                onDelete={() => remove.mutate(c.id)}
              />
            ))}
          </AnimatePresence>
        </ul>
        {filtered.length === 0 && <EmptyState title="No challenges match">Try another filter or log a new problem.</EmptyState>}
        {filtered.length > limit && (
          <div className="mt-4 flex justify-center">
            <Button variant="secondary" size="sm" onClick={() => setLimit((l) => l + 20)}>
              Show more ({filtered.length - limit} left)
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
