import { AnimatePresence, motion } from 'motion/react';
import { CornerDownLeft, Search, type LucideIcon } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

export interface Command {
  id: string;
  group: string;
  label: string;
  /** Extra words that should match a search, e.g. "leetcode" for the challenge form. */
  keywords?: string;
  icon: LucideIcon;
  /** Tailwind text colour for the icon. */
  color?: string;
  run: () => void;
}

/** True when the key press is going into a text field, so global shortcuts should stay out of the way. */
export function isTyping(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  return !!t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));
}

function matches(c: Command, query: string) {
  const haystack = `${c.group} ${c.label} ${c.keywords ?? ''}`.toLowerCase();
  // Every word typed must appear somewhere, in any order: "log leet" finds the challenge form.
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => haystack.includes(w));
}

/**
 * Editor-style command bar: type to filter, arrow keys to move, Enter to run.
 * Opened from the shell with "/" or Ctrl/Cmd+K.
 */
export function CommandPalette({ open, onClose, commands }: { open: boolean; onClose: () => void; commands: Command[] }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => commands.filter((c) => matches(c, query)), [commands, query]);

  // Fresh state every time it opens.
  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  // Keep the highlighted row visible while arrowing through a long list.
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (c: Command | undefined) => {
    if (!c) return;
    onClose();
    c.run();
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(results[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  // Group headings, in the order commands were given.
  let lastGroup = '';
  const rows: ReactNode[] = results.map((c, i) => {
    const heading = c.group !== lastGroup ? c.group : null;
    lastGroup = c.group;
    const Icon = c.icon;
    return (
      <div key={c.id}>
        {heading && <div className="px-3 pb-1 pt-3 text-[0.75rem] text-slate-500">{heading}</div>}
        <button
          type="button"
          data-index={i}
          onMouseMove={() => setActive(i)}
          onClick={() => run(c)}
          className={cn(
            'flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-[0.875rem]',
            i === active ? 'bg-indigo-400/15 text-slate-50' : 'text-slate-300',
          )}
        >
          <Icon size={15} className={cn('shrink-0', c.color ?? 'text-slate-400')} />
          <span className="flex-1 truncate">{c.label}</span>
          {i === active && <CornerDownLeft size={13} className="text-slate-500" />}
        </button>
      </div>
    );
  });

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
        >
          <div className="absolute inset-0 bg-black/50" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command bar"
            className="relative w-full max-w-xl overflow-hidden rounded-lg border border-white/10 bg-slate-900 shadow-2xl shadow-black/50"
            initial={{ y: -8, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -8, scale: 0.98 }}
            transition={{ duration: 0.14 }}
          >
            <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-3">
              <Search size={15} className="text-slate-500" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Log a problem, add a project, go to a page…"
                aria-label="Search commands"
                className="h-11 flex-1 bg-transparent text-[0.875rem] text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
              <kbd className="rounded border border-white/10 px-1.5 py-0.5 text-[0.6875rem] text-slate-500">esc</kbd>
            </div>
            <div ref={listRef} className="max-h-[50vh] overflow-y-auto p-1.5">
              {rows.length ? rows : <p className="px-3 py-6 text-center text-[0.875rem] text-slate-500">No matching commands</p>}
            </div>
            <div className="flex gap-4 border-t border-white/[0.07] px-3 py-2 text-[0.75rem] text-slate-500">
              <span>↑↓ move</span>
              <span>enter run</span>
              <span>/ or ctrl+k open</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
