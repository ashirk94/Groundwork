import { motion } from 'motion/react';
import { Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './Button';
import { EditButton } from './Modal';

/** One row in an activity list, with optional edit and delete buttons that appear on hover. */
export function ListRow({
  icon,
  title,
  meta,
  right,
  onDelete,
  edit,
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  right?: ReactNode;
  onDelete?: () => void;
  /** Modal title and the edit form; `close` closes the modal. */
  edit?: { title: string; form: (close: () => void) => ReactNode };
  className?: string;
}) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0 }}
      transition={{ duration: 0.25 }}
      className={cn('group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.04]', className)}
    >
      {icon}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-slate-100">{title}</div>
        {meta && <div className="mt-0.5 truncate text-xs text-slate-500">{meta}</div>}
      </div>
      {right}
      {edit && <EditButton title={edit.title}>{edit.form}</EditButton>}
      {onDelete && (
        <Button
          variant="danger"
          size="icon"
          aria-label="Delete"
          className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          onClick={() => {
            if (confirm('Delete this entry?')) onDelete();
          }}
        >
          <Trash2 size={14} />
        </Button>
      )}
    </motion.li>
  );
}

export function IconBubble({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', className)}>{children}</span>;
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 px-6 py-10 text-center">
      <p className="text-sm font-medium text-slate-300">{title}</p>
      {children && <div className="mt-1 text-xs text-slate-500">{children}</div>}
    </div>
  );
}
