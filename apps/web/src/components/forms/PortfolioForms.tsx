import { zodResolver } from '@hookform/resolvers/zod';
import {
  ACCENTS,
  accentSchema,
  CERT_STATUS_LABELS,
  CERT_STATUSES,
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPES,
  isoDate,
  JOB_CATEGORIES,
  JOB_CATEGORY_LABELS,
  type Entity,
} from '@groundwork/shared';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useSave } from '@/lib/hooks';
import { ACCENT, cn, emptyToUndefined, splitList } from '@/lib/utils';
import { CheckboxField, FormActions, FormGrid, full, SelectField, TextAreaField, TextField, toOptions } from './FormKit';

const optionalDate = z.union([isoDate, z.literal('')]);

// ─── Job experience ──────────────────────────────────────────────────────────

const jobFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Required'),
    company: z.string().trim().min(1, 'Required'),
    location: z.string(),
    category: z.enum(JOB_CATEGORIES),
    employmentType: z.enum(EMPLOYMENT_TYPES),
    startDate: isoDate,
    current: z.boolean(),
    endDate: optionalDate,
    summary: z.string(),
    highlights: z.string(),
    skills: z.string(),
  })
  .refine((v) => v.current || v.endDate !== '', { path: ['endDate'], message: 'Add an end date or tick "I work here now"' })
  .refine((v) => v.current || v.endDate === '' || v.endDate >= v.startDate, { path: ['endDate'], message: 'End date is before the start date' });

export function JobForm({ onDone, initial }: { onDone: () => void; initial?: Entity<'jobs'> }) {
  const save = useSave('jobs');
  const { register, handleSubmit, watch, formState: { errors } } = useForm<z.infer<typeof jobFormSchema>>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: initial
      ? {
          ...initial,
          location: initial.location ?? '',
          current: initial.endDate === null,
          endDate: initial.endDate ?? '',
          summary: initial.summary ?? '',
          highlights: initial.highlights.join('\n'),
          skills: initial.skills.join(', '),
        }
      : {
      title: '', company: '', location: '', category: 'software_engineering', employmentType: 'full_time',
      startDate: '', current: false, endDate: '', summary: '', highlights: '', skills: '',
    },
  });
  const current = watch('current');

  const onSubmit = handleSubmit(async ({ current, ...v }) => {
    await save.mutateAsync({
      id: initial?.id,
      input: {
        ...v,
        location: emptyToUndefined(v.location),
        endDate: current || !v.endDate ? null : v.endDate,
        summary: emptyToUndefined(v.summary),
        highlights: v.highlights.split('\n').map((s) => s.replace(/^[-•*]\s*/, '').trim()).filter(Boolean),
        skills: splitList(v.skills),
      },
    });
    onDone();
  });

  return (
    <form onSubmit={onSubmit}>
      <FormGrid>
        <TextField label="Job title" placeholder="QA Analyst" error={errors.title?.message} {...register('title')} autoFocus />
        <TextField label="Company" error={errors.company?.message} {...register('company')} />
        <SelectField label="Category" options={toOptions(JOB_CATEGORY_LABELS)} {...register('category')} />
        <SelectField label="Employment type" options={toOptions(EMPLOYMENT_TYPE_LABELS)} {...register('employmentType')} />
        <TextField label="Start date" type="date" error={errors.startDate?.message} {...register('startDate')} />
        <TextField label="End date" type="date" disabled={current} error={errors.endDate?.message} {...register('endDate')} />
        <TextField label="Location" placeholder="Remote, Hybrid, City…" {...register('location')} />
        <div className="flex items-end pb-2">
          <CheckboxField label="I work here now" {...register('current')} />
        </div>
        <TextAreaField label="Summary" wrapperClassName={full} {...register('summary')} />
        <TextAreaField label="Highlights" placeholder={'One per line, e.g.\nCut release testing from 3 days to 4 hours'} rows={4} wrapperClassName={full} {...register('highlights')} />
        <TextField label="Skills" placeholder="Playwright, SQL, Jira" hint="Comma-separated" wrapperClassName={full} {...register('skills')} />
      </FormGrid>
      <FormActions onCancel={onDone} pending={save.isPending} submitLabel="Add job" editing={!!initial} />
    </form>
  );
}

// ─── Certification ───────────────────────────────────────────────────────────

const certFormSchema = z.object({
  name: z.string().trim().min(1, 'Required'),
  issuer: z.string().trim().min(1, 'Required'),
  status: z.enum(CERT_STATUSES),
  issueDate: optionalDate,
  expiryDate: optionalDate,
  credentialId: z.string(),
  credentialUrl: z.string(),
  skills: z.string(),
  accent: accentSchema,
});

export function CertificationForm({ onDone, initial }: { onDone: () => void; initial?: Entity<'certifications'> }) {
  const save = useSave('certifications');
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<z.infer<typeof certFormSchema>>({
    resolver: zodResolver(certFormSchema),
    defaultValues: initial
      ? {
          ...initial,
          issueDate: initial.issueDate ?? '',
          expiryDate: initial.expiryDate ?? '',
          credentialId: initial.credentialId ?? '',
          credentialUrl: initial.credentialUrl ?? '',
          skills: initial.skills.join(', '),
        }
      : { name: '', issuer: '', status: 'earned', issueDate: '', expiryDate: '', credentialId: '', credentialUrl: '', skills: '', accent: 'amber' },
  });
  const accent = watch('accent');

  const onSubmit = handleSubmit(async (v) => {
    await save.mutateAsync({
      id: initial?.id,
      input: {
        ...v,
        issueDate: emptyToUndefined(v.issueDate),
        expiryDate: emptyToUndefined(v.expiryDate),
        credentialId: emptyToUndefined(v.credentialId),
        credentialUrl: emptyToUndefined(v.credentialUrl),
        skills: splitList(v.skills),
      },
    });
    onDone();
  });

  return (
    <form onSubmit={onSubmit}>
      <FormGrid>
        <TextField label="Certification" placeholder="AWS Certified Cloud Practitioner" wrapperClassName={full} error={errors.name?.message} {...register('name')} autoFocus />
        <TextField label="Issuer" placeholder="Amazon Web Services" error={errors.issuer?.message} {...register('issuer')} />
        <SelectField label="Status" options={toOptions(CERT_STATUS_LABELS)} {...register('status')} />
        <TextField label="Issued" type="date" error={errors.issueDate?.message} {...register('issueDate')} />
        <TextField label="Expires" type="date" error={errors.expiryDate?.message} {...register('expiryDate')} />
        <TextField label="Credential ID" {...register('credentialId')} />
        <TextField label="Verification URL" placeholder="https://…" {...register('credentialUrl')} />
        <TextField label="Skills covered" hint="Comma-separated" wrapperClassName={full} {...register('skills')} />
        <div className={cn(full, 'flex flex-col gap-1.5')}>
          <span className="text-xs font-medium text-slate-300">Badge color</span>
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
      </FormGrid>
      <FormActions onCancel={onDone} pending={save.isPending} submitLabel="Add certification" editing={!!initial} />
    </form>
  );
}
