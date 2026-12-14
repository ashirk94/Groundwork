import { PROJECT_STATUS_LABELS } from '@groundwork/shared';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, FolderKanban, Layers, Plus, Rocket, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { ProjectCard } from '@/components/cards/ProjectCard';
import { Carousel3D } from '@/components/carousel/Carousel3D';
import { HorizontalBars, TrendChart } from '@/components/charts/Charts';
import { ProjectForm, ProjectSessionForm } from '@/components/forms/ProjectForms';
import { Badge, Chip } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState, IconBubble, ListRow } from '@/components/ui/ListRow';
import { EditButton, ModalButton } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { useCollection, useRemove } from '@/lib/hooks';
import { byDateDesc, inWeek, sum, weeklySeries } from '@/lib/stats';
import { ACCENT, cn, formatDate, formatMinutes, toHours } from '@/lib/utils';

export function ProjectsPage() {
  const { data: projects = [] } = useCollection('projects');
  const { data: sessions = [] } = useCollection('projectSessions');
  const removeProject = useRemove('projects');
  const removeSession = useRemove('projectSessions');

  const s = useMemo(() => {
    const minutesByProject = new Map<string, number>();
    for (const ps of sessions) minutesByProject.set(ps.projectId, (minutesByProject.get(ps.projectId) ?? 0) + ps.minutes);
    return {
      minutesByProject,
      totalHours: toHours(sum(sessions, (x) => x.minutes)),
      weekHours: toHours(sum(inWeek(sessions), (x) => x.minutes)),
      shipped: projects.filter((p) => p.status === 'completed').length,
      bars: projects
        .map((p) => ({ name: p.title, value: toHours(minutesByProject.get(p.id) ?? 0), color: ACCENT[p.accent].hex }))
        .filter((b) => b.value > 0)
        .sort((a, b) => b.value - a.value),
      weekly: weeklySeries(sessions, (x) => x.minutes / 60).map((w) => ({ ...w, value: Math.round(w.value * 10) / 10 })),
      recent: [...sessions].sort(byDateDesc).slice(0, 12),
    };
  }, [projects, sessions]);

  const projectById = (id: string) => projects.find((p) => p.id === id);

  return (
    <div>
      <PageHeader
        eyebrow="Builds"
        title="Projects"
        description="Show off what you've built and track the hours you put into each project."
        actions={
          <>
            <ModalButton label="Log time" variant="secondary" icon={<Clock size={15} />} title="Log time on a project">
              {(close) => <ProjectSessionForm onDone={close} />}
            </ModalButton>
            <ModalButton label="Add project" icon={<Plus size={15} />} title="Add a project">
              {(close) => <ProjectForm onDone={close} />}
            </ModalButton>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Projects" value={projects.length} icon={<FolderKanban size={16} />} accent="text-amber-300 bg-amber-400/10" />
        <StatCard label="Shipped" value={s.shipped} icon={<Rocket size={16} />} accent="text-emerald-300 bg-emerald-400/10" delay={0.05} />
        <StatCard label="Hours logged" value={s.totalHours} decimals={1} suffix="h" icon={<Layers size={16} />} accent="text-indigo-300 bg-indigo-400/10" delay={0.1} />
        <StatCard label="This week" value={s.weekHours} decimals={1} suffix="h" icon={<Clock size={16} />} accent="text-sky-300 bg-sky-400/10" delay={0.15} />
      </div>

      {projects.length > 0 && (
        <section className="mt-8">
          <Carousel3D
            label="Projects"
            items={projects}
            getKey={(p) => p.id}
            cardWidth={330}
            height={430}
            renderItem={(p, active) => <ProjectCard project={p} active={active} hours={toHours(s.minutesByProject.get(p.id) ?? 0)} />}
          />
        </section>
      )}

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Hours per project" subtitle="All time" />
          {s.bars.length ? <HorizontalBars data={s.bars} unit="h" /> : <EmptyState title="No time logged yet" />}
        </Card>
        <Card delay={0.05}>
          <CardHeader title="Project hours per week" subtitle="Last 12 weeks" />
          <TrendChart data={s.weekly} color="#ffc83d" unit="h" name="Hours" height={220} />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3" delay={0.1}>
          <CardHeader title="All projects" subtitle="Deleting a project also deletes its time entries" />
          {projects.length === 0 && <EmptyState title="No projects yet">Add your first project to start your portfolio.</EmptyState>}
          <motion.div layout className="grid gap-3 sm:grid-cols-2">
            <AnimatePresence>
              {projects.map((p) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.02] p-4"
                >
                  <div className={cn('absolute inset-y-0 left-0 w-1 bg-gradient-to-b', ACCENT[p.accent].gradient)} />
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-white">{p.title}</div>
                      <div className="mt-0.5 text-[0.75rem] text-slate-500">
                        {PROJECT_STATUS_LABELS[p.status]} · {formatMinutes(s.minutesByProject.get(p.id) ?? 0)} logged
                      </div>
                    </div>
                    <div className="flex shrink-0">
                      <EditButton title="Edit project" label={`Edit ${p.title}`}>
                        {(close) => <ProjectForm initial={p} onDone={close} />}
                      </EditButton>
                      <Button
                        variant="danger"
                        size="icon"
                        aria-label={`Delete ${p.title}`}
                        className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                        onClick={() => confirm(`Delete "${p.title}" and its time entries?`) && removeProject.mutate(p.id)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {p.techStack.slice(0, 4).map((t) => (
                      <Chip key={t}>{t}</Chip>
                    ))}
                  </div>
                  {p.featured && <Badge className="mt-3 border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-200">Featured</Badge>}
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </Card>

        <Card className="lg:col-span-2" delay={0.15}>
          <CardHeader title="Recent work sessions" />
          <ul className="-mx-2 space-y-0.5">
            <AnimatePresence initial={false} mode="popLayout">
              {s.recent.map((ps) => {
                const p = projectById(ps.projectId);
                return (
                  <ListRow
                    key={ps.id}
                    icon={
                      <IconBubble className={cn(p ? ACCENT[p.accent].soft : 'bg-white/5', p ? ACCENT[p.accent].text : 'text-slate-400')}>
                        <Clock size={15} />
                      </IconBubble>
                    }
                    title={p?.title ?? 'Unknown project'}
                    meta={`${formatDate(ps.date)}${ps.notes ? ` · ${ps.notes}` : ''}`}
                    right={<span className="text-xs text-slate-300 tabular-nums">{formatMinutes(ps.minutes)}</span>}
                    edit={{ title: 'Edit time entry', form: (close) => <ProjectSessionForm initial={ps} onDone={close} /> }}
                    onDelete={() => removeSession.mutate(ps.id)}
                  />
                );
              })}
            </AnimatePresence>
          </ul>
          {s.recent.length === 0 && <EmptyState title="No sessions yet" />}
        </Card>
      </div>
    </div>
  );
}
