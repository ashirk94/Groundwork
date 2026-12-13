import { zodResolver } from '@hookform/resolvers/zod';
import { DIFFICULTIES, DIFFICULTY_LABELS, isoDate, PLATFORM_LABELS, PLATFORMS, todayISO } from '@groundwork/shared';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useCreate } from '@/lib/hooks';
import { emptyToUndefined, splitList } from '@/lib/utils';
import { CheckboxField, FormActions, FormGrid, full, SelectField, TextField, toOptions } from './FormKit';

const schema = z.object({
  platform: z.enum(PLATFORMS),
  title: z.string().trim().min(1, 'Required'),
  difficulty: z.enum(DIFFICULTIES),
  date: isoDate,
  minutes: z.number({ error: 'Enter minutes' }).int().positive('Must be more than 0'),
  solved: z.boolean(),
  topics: z.string(),
  url: z.string(),
});
type Values = z.infer<typeof schema>;

export function ChallengeForm({ onDone }: { onDone: () => void }) {
  const create = useCreate('challenges');
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { platform: 'leetcode', title: '', difficulty: 'medium', date: todayISO(), minutes: 30, solved: true, topics: '', url: '' },
  });

  const onSubmit = handleSubmit(async (v) => {
    await create.mutateAsync({ ...v, topics: splitList(v.topics), url: emptyToUndefined(v.url) });
    onDone();
  });

  return (
    <form onSubmit={onSubmit}>
      <FormGrid>
        <TextField label="Problem" placeholder="Two Sum" wrapperClassName={full} error={errors.title?.message} {...register('title')} autoFocus />
        <SelectField label="Platform" options={toOptions(PLATFORM_LABELS)} {...register('platform')} />
        <SelectField label="Difficulty" options={toOptions(DIFFICULTY_LABELS)} {...register('difficulty')} />
        <TextField label="Date" type="date" error={errors.date?.message} {...register('date')} />
        <TextField label="Time spent (minutes)" type="number" min={1} error={errors.minutes?.message} {...register('minutes', { valueAsNumber: true })} />
        <TextField label="Topics" placeholder="Array, Hash Table" hint="Comma-separated" wrapperClassName={full} {...register('topics')} />
        <TextField label="Link (optional)" placeholder="https://leetcode.com/problems/…" wrapperClassName={full} {...register('url')} />
        <CheckboxField label="Solved it" {...register('solved')} />
      </FormGrid>
      <FormActions onCancel={onDone} pending={create.isPending} submitLabel="Log challenge" />
    </form>
  );
}
