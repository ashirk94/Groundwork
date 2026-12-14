import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/Button';

const control =
  'w-full rounded-none border border-slate-300/30 bg-slate-950/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 transition focus:border-indigo-400/60 focus:outline-none focus:ring-2 focus:ring-indigo-400/20';

function Label({ label, error, hint, children, className }: { label: string; error?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('flex flex-col gap-1.5', className)}>
      <span className="label-tech text-[0.6875rem] text-slate-400">{label}</span>
      {children}
      {error ? <span className="text-[0.75rem] text-rose-300">{error}</span> : hint && <span className="text-[0.75rem] text-slate-500">{hint}</span>}
    </label>
  );
}

type FieldProps = { label: string; error?: string; hint?: string; wrapperClassName?: string };

export function TextField({ label, error, hint, wrapperClassName, className, ...props }: ComponentProps<'input'> & FieldProps) {
  return (
    <Label label={label} error={error} hint={hint} className={wrapperClassName}>
      <input className={cn(control, error && 'border-rose-400/50', className)} {...props} />
    </Label>
  );
}

export function TextAreaField({ label, error, hint, wrapperClassName, className, ...props }: ComponentProps<'textarea'> & FieldProps) {
  return (
    <Label label={label} error={error} hint={hint} className={wrapperClassName}>
      <textarea rows={3} className={cn(control, 'resize-y', className)} {...props} />
    </Label>
  );
}

export function SelectField({
  label,
  error,
  hint,
  wrapperClassName,
  options,
  className,
  ...props
}: ComponentProps<'select'> & FieldProps & { options: { value: string; label: string }[] }) {
  return (
    <Label label={label} error={error} hint={hint} className={wrapperClassName}>
      <select className={cn(control, 'appearance-none', className)} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-slate-900">
            {o.label}
          </option>
        ))}
      </select>
    </Label>
  );
}

export function CheckboxField({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
      <input type="checkbox" className="h-4 w-4 rounded border-white/20 bg-slate-950 accent-indigo-500" {...props} />
      {label}
    </label>
  );
}

export function FormGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>;
}

export function FormActions({
  onCancel,
  pending,
  submitLabel = 'Save',
  editing,
}: {
  onCancel: () => void;
  pending?: boolean;
  submitLabel?: string;
  /** Editing an existing entry: the button says "Save changes" whatever `submitLabel` is. */
  editing?: boolean;
}) {
  return (
    <div className="mt-6 flex justify-end gap-2">
      <Button variant="ghost" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" disabled={pending}>
        {pending ? 'Saving…' : editing ? 'Save changes' : submitLabel}
      </Button>
    </div>
  );
}

/** Turns a `Record<value, label>` into select options. */
export const toOptions = <T extends string>(labels: Record<T, string>) =>
  (Object.entries(labels) as [T, string][]).map(([value, label]) => ({ value, label }));

export const full = 'sm:col-span-2';
