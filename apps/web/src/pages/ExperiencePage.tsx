import { EMPLOYMENT_TYPE_LABELS, JOB_CATEGORIES, JOB_CATEGORY_LABELS, type JobCategory } from '@groundwork/shared';
import { AnimatePresence, motion } from 'motion/react';
import { Briefcase, Building2, CalendarDays, Layers, MapPin, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { JobForm } from '@/components/forms/PortfolioForms';
import { Chip } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/ListRow';
import { EditButton, ModalButton } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Segmented } from '@/components/ui/Segmented';
import { StatCard } from '@/components/ui/StatCard';
import { useCollection, useRemove } from '@/lib/hooks';
import { cn, formatDuration, formatMonthYear, JOB_CATEGORY_STYLE, monthsBetween } from '@/lib/utils';

export function ExperiencePage() {
  const { data: jobs = [] } = useCollection('jobs');
  const remove = useRemove('jobs');
  const [filter, setFilter] = useState<JobCategory | 'all'>('all');

  const sorted = useMemo(
    () => [...jobs].sort((a, b) => (b.endDate ?? '9999').localeCompare(a.endDate ?? '9999') || b.startDate.localeCompare(a.startDate)),
    [jobs],
  );
  const visible = sorted.filter((j) => filter === 'all' || j.category === filter);
  const usedCategories = JOB_CATEGORIES.filter((c) => jobs.some((j) => j.category === c));
  const totalMonths = jobs.reduce((acc, j) => acc + monthsBetween(j.startDate, j.endDate), 0);
  const skills = new Set(jobs.flatMap((j) => j.skills));

  return (
    <div>
      <PageHeader
        eyebrow="Career"
        title="Job Experience"
        description="Tech-related roles: software engineering, QA, IT, AI training, data, DevOps and more."
        actions={
          <ModalButton label="Add job" icon={<Plus size={15} />} title="Add job experience">
            {(close) => <JobForm onDone={close} />}
          </ModalButton>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Roles" value={jobs.length} icon={<Briefcase size={16} />} accent="text-sky-300 bg-sky-400/10" />
        <StatCard label="Years in tech" value={totalMonths / 12} decimals={1} icon={<CalendarDays size={16} />} accent="text-indigo-300 bg-indigo-400/10" delay={0.05} />
        <StatCard label="Areas" value={usedCategories.length} icon={<Layers size={16} />} accent="text-fuchsia-300 bg-fuchsia-400/10" hint={usedCategories.map((c) => JOB_CATEGORY_LABELS[c].split(' ')[0]).join(', ')} delay={0.1} />
        <StatCard label="Skills used" value={skills.size} icon={<Sparkles size={16} />} accent="text-emerald-300 bg-emerald-400/10" delay={0.15} />
      </div>

      <div className="mt-8 mb-6">
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all' as const, label: 'All', count: jobs.length },
            ...usedCategories.map((c) => ({ value: c, label: JOB_CATEGORY_LABELS[c], count: jobs.filter((j) => j.category === c).length })),
          ]}
        />
      </div>

      {visible.length === 0 && <EmptyState title="No jobs here yet">Add a role to build your timeline.</EmptyState>}

      <ol className="relative">
        {/* Animated timeline spine */}
        {visible.length > 0 && (
          <motion.div
            className="absolute left-[19px] top-2 w-px bg-gradient-to-b from-indigo-400/60 via-white/10 to-transparent md:left-[171px]"
            initial={{ height: 0 }}
            animate={{ height: 'calc(100% - 1rem)' }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        )}
        <AnimatePresence mode="popLayout">
          {visible.map((j, i) => {
            const current = j.endDate === null;
            return (
              <motion.li
                key={j.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ delay: i * 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative mb-6 flex gap-5 md:gap-8"
              >
                <div className="hidden w-32 shrink-0 pt-4 text-right md:block">
                  <div className="text-xs font-medium text-slate-300">
                    {formatMonthYear(j.startDate)} – {current ? 'Present' : formatMonthYear(j.endDate!)}
                  </div>
                  <div className="mt-0.5 text-[0.75rem] text-slate-500">{formatDuration(monthsBetween(j.startDate, j.endDate))}</div>
                </div>

                <div className="relative z-10 mt-3 shrink-0">
                  <div className={cn('grid h-10 w-10 place-items-center rounded-xl border bg-slate-950', JOB_CATEGORY_STYLE[j.category])}>
                    <Building2 size={17} />
                  </div>
                  {current && <span className="absolute -right-1 -top-1 h-3 w-3 animate-pulse rounded-full border-2 border-slate-950 bg-emerald-400" />}
                </div>

                <Card className="group flex-1" delay={0} whileHover={{ x: 4 }}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-white">{j.title}</h3>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                        <span className="font-medium text-slate-300">{j.company}</span>
                        <span>{EMPLOYMENT_TYPE_LABELS[j.employmentType]}</span>
                        {j.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={11} /> {j.location}
                          </span>
                        )}
                        <span className="md:hidden">
                          {formatMonthYear(j.startDate)} – {current ? 'Present' : formatMonthYear(j.endDate!)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn('rounded-full border px-2.5 py-0.5 text-[0.75rem] font-medium', JOB_CATEGORY_STYLE[j.category])}>{JOB_CATEGORY_LABELS[j.category]}</span>
                      <EditButton title="Edit job experience" label={`Edit ${j.title}`}>
                        {(close) => <JobForm initial={j} onDone={close} />}
                      </EditButton>
                      <Button
                        variant="danger"
                        size="icon"
                        aria-label={`Delete ${j.title}`}
                        className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                        onClick={() => confirm(`Delete "${j.title}"?`) && remove.mutate(j.id)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                  {j.summary && <p className="mt-3 text-sm text-slate-300">{j.summary}</p>}
                  {j.highlights.length > 0 && (
                    <ul className="mt-3 space-y-1.5">
                      {j.highlights.map((h) => (
                        <li key={h} className="flex gap-2 text-sm text-slate-400">
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-indigo-400" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  )}
                  {j.skills.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {j.skills.map((s) => (
                        <Chip key={s}>{s}</Chip>
                      ))}
                    </div>
                  )}
                </Card>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </div>
  );
}
