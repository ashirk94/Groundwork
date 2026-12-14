import { zodResolver } from '@hookform/resolvers/zod';
import { EVENT_TYPE_LABELS, EVENT_TYPES, isoDate, todayISO, type Entity } from '@groundwork/shared';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useSave } from '@/lib/hooks';
import { emptyToUndefined } from '@/lib/utils';
import { FormActions, FormGrid, full, SelectField, TextAreaField, TextField, toOptions } from './FormKit';

const minutes = z.number({ error: 'Enter minutes' }).int().positive('Must be more than 0');
const count = z.number({ error: 'Enter a number' }).int().min(0, 'Cannot be negative');

// ─── Networking event ────────────────────────────────────────────────────────

const eventSchema = z.object({
  name: z.string().trim().min(1, 'Required'),
  type: z.enum(EVENT_TYPES),
  date: isoDate,
  minutes,
  location: z.string(),
  contactsMade: count,
  notes: z.string(),
});

export function EventForm({ onDone, initial }: { onDone: () => void; initial?: Entity<'events'> }) {
  const save = useSave('events');
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof eventSchema>>({
    resolver: zodResolver(eventSchema),
    defaultValues: initial
      ? { ...initial, location: initial.location ?? '', notes: initial.notes ?? '' }
      : { name: '', type: 'meetup', date: todayISO(), minutes: 120, location: '', contactsMade: 0, notes: '' },
  });
  const onSubmit = handleSubmit(async (v) => {
    await save.mutateAsync({ id: initial?.id, input: { ...v, location: emptyToUndefined(v.location), notes: emptyToUndefined(v.notes) } });
    onDone();
  });
  return (
    <form onSubmit={onSubmit}>
      <FormGrid>
        <TextField label="Event name" placeholder="Downtown JavaScript Meetup" wrapperClassName={full} error={errors.name?.message} {...register('name')} autoFocus />
        <SelectField label="Type" options={toOptions(EVENT_TYPE_LABELS)} {...register('type')} />
        <TextField label="Date" type="date" error={errors.date?.message} {...register('date')} />
        <TextField label="Time spent (minutes)" type="number" min={1} error={errors.minutes?.message} {...register('minutes', { valueAsNumber: true })} />
        <TextField label="New contacts made" type="number" min={0} error={errors.contactsMade?.message} {...register('contactsMade', { valueAsNumber: true })} />
        <TextField label="Location" placeholder="Online, or venue name" wrapperClassName={full} {...register('location')} />
        <TextAreaField label="Notes" placeholder="Who did you meet? Any follow-ups?" wrapperClassName={full} {...register('notes')} />
      </FormGrid>
      <FormActions onCancel={onDone} pending={save.isPending} submitLabel="Log event" editing={!!initial} />
    </form>
  );
}

// ─── LinkedIn outreach ───────────────────────────────────────────────────────

const linkedInSchema = z.object({
  date: isoDate,
  messagesSent: z.number({ error: 'Enter a number' }).int().positive('Must be more than 0'),
  repliesReceived: count,
  notes: z.string(),
});

export function LinkedInForm({ onDone, initial }: { onDone: () => void; initial?: Entity<'linkedin'> }) {
  const save = useSave('linkedin');
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof linkedInSchema>>({
    resolver: zodResolver(linkedInSchema),
    defaultValues: initial ? { ...initial, notes: initial.notes ?? '' } : { date: todayISO(), messagesSent: 3, repliesReceived: 0, notes: '' },
  });
  const onSubmit = handleSubmit(async (v) => {
    await save.mutateAsync({ id: initial?.id, input: { ...v, notes: emptyToUndefined(v.notes) } });
    onDone();
  });
  return (
    <form onSubmit={onSubmit}>
      <FormGrid>
        <TextField label="Date" type="date" wrapperClassName={full} error={errors.date?.message} {...register('date')} />
        <TextField label="Messages sent" type="number" min={1} error={errors.messagesSent?.message} {...register('messagesSent', { valueAsNumber: true })} autoFocus />
        <TextField label="Replies received" type="number" min={0} error={errors.repliesReceived?.message} {...register('repliesReceived', { valueAsNumber: true })} />
        <TextAreaField label="Notes" placeholder="Who did you reach out to?" wrapperClassName={full} {...register('notes')} />
      </FormGrid>
      <FormActions onCancel={onDone} pending={save.isPending} submitLabel="Log messages" editing={!!initial} />
    </form>
  );
}

// ─── Video call introduction ─────────────────────────────────────────────────

const introSchema = z.object({
  contactName: z.string().trim().min(1, 'Required'),
  role: z.string(),
  company: z.string().trim().min(1, 'Required'),
  date: isoDate,
  minutes,
  notes: z.string(),
});

export function IntroForm({ onDone, initial }: { onDone: () => void; initial?: Entity<'intros'> }) {
  const save = useSave('intros');
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof introSchema>>({
    resolver: zodResolver(introSchema),
    defaultValues: initial
      ? { ...initial, role: initial.role ?? '', notes: initial.notes ?? '' }
      : { contactName: '', role: '', company: '', date: todayISO(), minutes: 30, notes: '' },
  });
  const onSubmit = handleSubmit(async (v) => {
    await save.mutateAsync({ id: initial?.id, input: { ...v, role: emptyToUndefined(v.role), notes: emptyToUndefined(v.notes) } });
    onDone();
  });
  return (
    <form onSubmit={onSubmit}>
      <FormGrid>
        <TextField label="Contact name" error={errors.contactName?.message} {...register('contactName')} autoFocus />
        <TextField label="Their role" placeholder="Engineering Manager" {...register('role')} />
        <TextField label="Company" error={errors.company?.message} {...register('company')} />
        <TextField label="Date" type="date" error={errors.date?.message} {...register('date')} />
        <TextField label="Call length (minutes)" type="number" min={1} error={errors.minutes?.message} {...register('minutes', { valueAsNumber: true })} />
        <TextAreaField label="Notes" placeholder="Advice, next steps, referrals…" wrapperClassName={full} {...register('notes')} />
      </FormGrid>
      <FormActions onCancel={onDone} pending={save.isPending} submitLabel="Log intro call" editing={!!initial} />
    </form>
  );
}
