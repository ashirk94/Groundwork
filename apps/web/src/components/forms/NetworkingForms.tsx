import { zodResolver } from '@hookform/resolvers/zod';
import { EVENT_TYPE_LABELS, EVENT_TYPES, isoDate, todayISO } from '@groundwork/shared';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useCreate } from '@/lib/hooks';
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

export function EventForm({ onDone }: { onDone: () => void }) {
  const create = useCreate('events');
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof eventSchema>>({
    resolver: zodResolver(eventSchema),
    defaultValues: { name: '', type: 'meetup', date: todayISO(), minutes: 120, location: '', contactsMade: 0, notes: '' },
  });
  const onSubmit = handleSubmit(async (v) => {
    await create.mutateAsync({ ...v, location: emptyToUndefined(v.location), notes: emptyToUndefined(v.notes) });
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
      <FormActions onCancel={onDone} pending={create.isPending} submitLabel="Log event" />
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

export function LinkedInForm({ onDone }: { onDone: () => void }) {
  const create = useCreate('linkedin');
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof linkedInSchema>>({
    resolver: zodResolver(linkedInSchema),
    defaultValues: { date: todayISO(), messagesSent: 3, repliesReceived: 0, notes: '' },
  });
  const onSubmit = handleSubmit(async (v) => {
    await create.mutateAsync({ ...v, notes: emptyToUndefined(v.notes) });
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
      <FormActions onCancel={onDone} pending={create.isPending} submitLabel="Log messages" />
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

export function IntroForm({ onDone }: { onDone: () => void }) {
  const create = useCreate('intros');
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof introSchema>>({
    resolver: zodResolver(introSchema),
    defaultValues: { contactName: '', role: '', company: '', date: todayISO(), minutes: 30, notes: '' },
  });
  const onSubmit = handleSubmit(async (v) => {
    await create.mutateAsync({ ...v, role: emptyToUndefined(v.role), notes: emptyToUndefined(v.notes) });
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
      <FormActions onCancel={onDone} pending={create.isPending} submitLabel="Log intro call" />
    </form>
  );
}
