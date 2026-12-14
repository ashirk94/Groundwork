import { zodResolver } from '@hookform/resolvers/zod';
import { ACCENTS, accentSchema, isoDate, PROJECT_STATUS_LABELS, PROJECT_STATUSES, todayISO, type Entity } from '@groundwork/shared';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useCollection, useSave } from '@/lib/hooks';
import { ACCENT, cn, emptyToUndefined, splitList } from '@/lib/utils';
import { CheckboxField, FormActions, FormGrid, full, SelectField, TextAreaField, TextField, toOptions } from './FormKit';

// ─── Project ─────────────────────────────────────────────────────────────────

const projectFormSchema = z.object({
  title: z.string().trim().min(1, 'Required'),
  summary: z.string().trim().min(1, 'Required'),
  description: z.string(),
  techStack: z.string(),
  status: z.enum(PROJECT_STATUSES),
  featured: z.boolean(),
  accent: accentSchema,
  repoUrl: z.string(),
  liveUrl: z.string(),
  startDate: isoDate,
});

export function ProjectForm({ onDone, initial }: { onDone: () => void; initial?: Entity<'projects'> }) {
  const save = useSave('projects');
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<z.infer<typeof projectFormSchema>>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: initial
      ? {
          ...initial,
          description: initial.description ?? '',
          techStack: initial.techStack.join(', '),
          repoUrl: initial.repoUrl ?? '',
          liveUrl: initial.liveUrl ?? '',
        }
      : {
      title: '', summary: '', description: '', techStack: '', status: 'in_progress', featured: true,
      accent: 'indigo', repoUrl: '', liveUrl: '', startDate: todayISO(),
    },
  });
  const accent = watch('accent');

  const onSubmit = handleSubmit(async (v) => {
    await save.mutateAsync({
      id: initial?.id,
      input: {
        ...v,
        description: emptyToUndefined(v.description),
        techStack: splitList(v.techStack),
        repoUrl: emptyToUndefined(v.repoUrl),
        liveUrl: emptyToUndefined(v.liveUrl),
      },
    });
    onDone();
  });

  return (
    <form onSubmit={onSubmit}>
      <FormGrid>
        <TextField label="Project name" wrapperClassName={full} error={errors.title?.message} {...register('title')} autoFocus />
        <TextField label="One-line summary" wrapperClassName={full} error={errors.summary?.message} {...register('summary')} />
        <TextAreaField label="Description" wrapperClassName={full} {...register('description')} />
        <TextField label="Tech stack" placeholder="React, Node.js, PostgreSQL" hint="Comma-separated" wrapperClassName={full} {...register('techStack')} />
        <SelectField label="Status" options={toOptions(PROJECT_STATUS_LABELS)} {...register('status')} />
        <TextField label="Start date" type="date" error={errors.startDate?.message} {...register('startDate')} />
        <TextField label="Repository URL" placeholder="https://github.com/…" {...register('repoUrl')} />
        <TextField label="Live demo URL" placeholder="https://…" {...register('liveUrl')} />
        <div className={cn(full, 'flex flex-col gap-1.5')}>
          <span className="text-xs font-medium text-slate-300">Card color</span>
          <div className="flex gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a}
                type="button"
                aria-label={a}
                onClick={() => setValue('accent', a)}
                className={cn(
                  'h-8 w-8 rounded-full bg-gradient-to-br transition-transform hover:scale-110',
                  ACCENT[a].gradient,
                  accent === a && 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-900',
                )}
              />
            ))}
          </div>
        </div>
        <CheckboxField label="Feature in the portfolio carousel" {...register('featured')} />
      </FormGrid>
      <FormActions onCancel={onDone} pending={save.isPending} submitLabel="Add project" editing={!!initial} />
    </form>
  );
}

// ─── Time spent on a project ─────────────────────────────────────────────────

const sessionSchema = z.object({
  projectId: z.string().min(1, 'Pick a project'),
  date: isoDate,
  minutes: z.number({ error: 'Enter minutes' }).int().positive('Must be more than 0'),
  notes: z.string(),
});

export function ProjectSessionForm({ onDone, projectId, initial }: { onDone: () => void; projectId?: string; initial?: Entity<'projectSessions'> }) {
  const save = useSave('projectSessions');
  const { data: projects = [] } = useCollection('projects');
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof sessionSchema>>({
    resolver: zodResolver(sessionSchema),
    defaultValues: initial
      ? { ...initial, notes: initial.notes ?? '' }
      : { projectId: projectId ?? projects.find((p) => p.status === 'in_progress')?.id ?? projects[0]?.id ?? '', date: todayISO(), minutes: 60, notes: '' },
  });
  const onSubmit = handleSubmit(async (v) => {
    await save.mutateAsync({ id: initial?.id, input: { ...v, notes: emptyToUndefined(v.notes) } });
    onDone();
  });

  if (projects.length === 0) {
    return <p className="text-sm text-slate-400">Add a project first, then you can log time against it.</p>;
  }

  return (
    <form onSubmit={onSubmit}>
      <FormGrid>
        <SelectField
          label="Project"
          wrapperClassName={full}
          error={errors.projectId?.message}
          options={projects.map((p) => ({ value: p.id, label: p.title }))}
          {...register('projectId')}
        />
        <TextField label="Date" type="date" error={errors.date?.message} {...register('date')} />
        <TextField label="Time spent (minutes)" type="number" min={1} step={5} error={errors.minutes?.message} {...register('minutes', { valueAsNumber: true })} autoFocus />
        <TextAreaField label="What did you work on?" wrapperClassName={full} {...register('notes')} />
      </FormGrid>
      <FormActions onCancel={onDone} pending={save.isPending} submitLabel="Log time" editing={!!initial} />
    </form>
  );
}
