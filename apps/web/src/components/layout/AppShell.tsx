import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Award,
  Briefcase,
  CalendarPlus,
  ChevronDown,
  Clock,
  Flame,
  FolderKanban,
  FolderPlus,
  Menu,
  MessageSquare,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
  Users,
  Video,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate, useOutlet } from 'react-router';
import { ChallengeForm } from '@/components/forms/CodingForms';
import { EventForm, IntroForm, LinkedInForm } from '@/components/forms/NetworkingForms';
import { CertificationForm, JobForm } from '@/components/forms/PortfolioForms';
import { ProjectForm, ProjectSessionForm } from '@/components/forms/ProjectForms';
import { Modal } from '@/components/ui/Modal';
import { DEMO_MODE } from '@/lib/api';
import { useAllData, useResetDemo } from '@/lib/hooks';
import { codingStreak, inWeek, sum, toActivities } from '@/lib/stats';
import { cn, toHours } from '@/lib/utils';
import { CommandPalette, isTyping, type Command } from './CommandPalette';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  color: string;
}

const NAV: { heading: string; items: NavItem[] }[] = [
  {
    heading: 'overview',
    items: [
      { to: '/progress', label: 'Progress', icon: Activity, color: 'text-indigo-300' },
      { to: '/portfolio', label: 'Portfolio', icon: Sparkles, color: 'text-fuchsia-300' },
    ],
  },
  {
    heading: 'track',
    items: [
      { to: '/networking', label: 'Networking', icon: Users, color: 'text-rose-300' },
      { to: '/coding', label: 'Coding Challenges', icon: Terminal, color: 'text-cyan-300' },
      { to: '/projects', label: 'Projects', icon: FolderKanban, color: 'text-amber-300' },
      { to: '/experience', label: 'Job Experience', icon: Briefcase, color: 'text-sky-300' },
      { to: '/certifications', label: 'Certifications', icon: Award, color: 'text-violet-300' },
    ],
  },
];

/** Drawing-sheet number for a page, e.g. "A-01" for the first overview page. */
const sheetNumber = (groupIndex: number, itemIndex: number) => `${String.fromCharCode(65 + groupIndex)}-${String(itemIndex + 1).padStart(2, '0')}`;

const findPage = (path: string) => {
  for (const [gi, group] of NAV.entries()) {
    const ii = group.items.findIndex((i) => path.startsWith(i.to));
    if (ii >= 0) return { group: group.heading, item: group.items[ii], sheet: sheetNumber(gi, ii) };
  }
  return undefined;
};

const today = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' });

type OpenForm = { title: string; render: (close: () => void) => ReactNode };

function Logo() {
  return (
    <div className="flex items-center gap-2 px-3">
      <img src="/favicon.svg" alt="" className="h-6 w-6" />
      <span className="font-display text-[1rem] font-bold uppercase tracking-[0.12em] text-slate-50">Groundwork</span>
      <span className="label-tech text-[0.6875rem] text-slate-500">Rev 0.1</span>
    </div>
  );
}

function CommandButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-2 border border-dashed border-slate-300/30 bg-slate-950/60 px-2.5 py-1.5 text-[0.8125rem] text-slate-400 transition-colors hover:border-indigo-400/70 hover:text-slate-100',
        className,
      )}
    >
      <Search size={13} />
      <span className="flex-1 text-left">Log anything…</span>
      <kbd className="border border-slate-300/25 px-1 font-mono text-[0.6875rem] text-slate-400">/</kbd>
    </button>
  );
}

/** The sheet index of a drawing set: numbered pages in collapsible sections. */
function Explorer({ onNavigate, onOpenCommands }: { onNavigate?: () => void; onOpenCommands: () => void }) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-12 items-center border-b border-slate-300/20">
        <Logo />
      </div>
      <div className="px-3 pt-3">
        <CommandButton onClick={onOpenCommands} className="w-full" />
      </div>
      <div className="label-tech px-4 pb-2 pt-5 text-slate-500">Sheet index</div>
      <nav className="flex flex-col">
        {NAV.map((group, gi) => {
          const isCollapsed = collapsed[group.heading];
          return (
            <div key={group.heading}>
              <button
                type="button"
                onClick={() => setCollapsed((c) => ({ ...c, [group.heading]: !c[group.heading] }))}
                aria-expanded={!isCollapsed}
                className="label-tech flex w-full items-center gap-1 px-3 py-1.5 text-slate-300 hover:bg-slate-100/[0.04]"
              >
                <ChevronDown size={14} className={cn('text-slate-500 transition-transform', isCollapsed && '-rotate-90')} />
                {group.heading}
              </button>
              {!isCollapsed && (
                <ul>
                  {group.items.map(({ to, label, icon: Icon, color }, ii) => (
                    <li key={to}>
                      <NavLink
                        to={to}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          cn(
                            'relative flex items-center gap-2.5 py-1.5 pl-5 pr-3 text-[0.875rem] transition-colors',
                            isActive ? 'bg-indigo-400/[0.08] text-slate-50' : 'text-slate-400 hover:bg-slate-100/[0.04] hover:text-slate-200',
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && <span className="absolute inset-y-0 left-0 w-0.5 bg-indigo-400" />}
                            <span className={cn('w-9 font-mono text-[0.75rem]', isActive ? 'text-indigo-300' : 'text-slate-500')}>{sheetNumber(gi, ii)}</span>
                            <Icon size={15} className={color} />
                            {label}
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}

/** The title block along the bottom of the sheet: one ruled cell per fact. */
function StatusBar({ onOpenCommands }: { onOpenCommands: () => void }) {
  const d = useAllData();
  const reset = useResetDemo();
  const week = useMemo(() => toHours(sum(inWeek(toActivities(d)), (a) => a.minutes)), [d]);
  const streak = useMemo(() => codingStreak(d.challenges), [d.challenges]);

  return (
    <footer className="label-tech fixed inset-x-0 bottom-0 z-40 flex h-7 items-stretch border-t border-slate-300/30 bg-slate-950 text-[0.6875rem] text-slate-300 [&>*]:flex [&>*]:items-center [&>*]:gap-1.5 [&>*]:border-r [&>*]:border-slate-300/20 [&>*]:px-3">
      <span className="font-display text-[0.8125rem] font-bold tracking-[0.12em] text-indigo-400">Groundwork</span>
      {DEMO_MODE && (
        <>
          <span>
            <span className="h-1.5 w-1.5 bg-indigo-400" /> Demo data
          </span>
          <button
            type="button"
            disabled={reset.isPending}
            onClick={() => confirm('Reset all demo data back to the sample data?') && reset.mutate()}
            className="hover:bg-slate-100/[0.06] hover:text-slate-50"
            title="Restore the original sample data"
          >
            <RotateCcw size={11} className={reset.isPending ? 'animate-spin' : ''} /> Reset
          </button>
        </>
      )}
      <span className="ml-auto border-l border-slate-300/20">
        <Flame size={12} className="text-cyan-300" /> {streak}d streak
      </span>
      <span className="!hidden sm:!flex">
        <Clock size={12} className="text-indigo-300" /> {week}h this week
      </span>
      <button type="button" onClick={onOpenCommands} className="!border-r-0 hover:bg-slate-100/[0.06] hover:text-slate-50">
        <Search size={11} /> / Log
      </button>
    </footer>
  );
}

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const outlet = useOutlet();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [form, setForm] = useState<OpenForm | null>(null);
  const page = findPage(location.pathname);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  // "/" or Ctrl/Cmd+K opens the command bar from anywhere except a text field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const ctrlK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
      if (ctrlK || (e.key === '/' && !isTyping(e) && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closeForm = useCallback(() => setForm(null), []);

  const commands = useMemo<Command[]>(() => {
    const open = (title: string, render: OpenForm['render']) => () => setForm({ title, render });
    return [
      { id: 'log-challenge', group: 'Log', label: 'Log challenge problem', keywords: 'coding leetcode hackerrank', icon: Terminal, color: 'text-cyan-300', run: open('Log a coding challenge problem', (c) => <ChallengeForm onDone={c} />) },
      { id: 'log-time', group: 'Log', label: 'Log project time', keywords: 'hours session work', icon: Clock, color: 'text-amber-300', run: open('Log time on a project', (c) => <ProjectSessionForm onDone={c} />) },
      { id: 'log-linkedin', group: 'Log', label: 'Log LinkedIn messages', keywords: 'networking outreach', icon: MessageSquare, color: 'text-rose-300', run: open('Log LinkedIn messages', (c) => <LinkedInForm onDone={c} />) },
      { id: 'log-event', group: 'Log', label: 'Log networking event', keywords: 'meetup career fair conference', icon: CalendarPlus, color: 'text-rose-300', run: open('Log a networking event', (c) => <EventForm onDone={c} />) },
      { id: 'log-intro', group: 'Log', label: 'Log video intro call', keywords: 'networking coffee chat', icon: Video, color: 'text-rose-300', run: open('Log a video call introduction', (c) => <IntroForm onDone={c} />) },
      { id: 'add-project', group: 'Add', label: 'Add project', keywords: 'portfolio', icon: FolderPlus, color: 'text-amber-300', run: open('Add a project', (c) => <ProjectForm onDone={c} />) },
      { id: 'add-job', group: 'Add', label: 'Add job experience', keywords: 'work role career', icon: Briefcase, color: 'text-sky-300', run: open('Add job experience', (c) => <JobForm onDone={c} />) },
      { id: 'add-cert', group: 'Add', label: 'Add certification', keywords: 'credential badge', icon: Award, color: 'text-violet-300', run: open('Add a certification', (c) => <CertificationForm onDone={c} />) },
      ...NAV.flatMap((g) =>
        g.items.map((i) => ({ id: `go-${i.to}`, group: 'Go to', label: i.label, keywords: 'page open', icon: i.icon, color: i.color, run: () => navigate(i.to) })),
      ),
    ];
  }, [navigate]);

  const PageIcon = page?.item.icon;

  return (
    <div className="min-h-screen pb-7 lg:pl-64">
      {/* Desktop explorer */}
      <aside className="fixed bottom-7 left-0 top-0 z-30 hidden w-64 border-r border-slate-300/20 bg-slate-950/90 lg:block">
        <Explorer onOpenCommands={openPalette} />
      </aside>

      {/* Mobile top bar + drawer */}
      <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-slate-300/20 bg-slate-950 pr-2 lg:hidden">
        <Logo />
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Open command bar" onClick={openPalette} className="rounded-md p-2 text-slate-300 hover:bg-white/5">
            <Search size={18} />
          </button>
          <button type="button" aria-label="Open menu" onClick={() => setMobileOpen(true)} className="rounded-md p-2 text-slate-300 hover:bg-white/5">
            <Menu size={18} />
          </button>
        </div>
      </header>
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-300/20 bg-slate-950 lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            >
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="absolute right-2 top-2 rounded-md p-1.5 text-slate-400 hover:bg-white/5"
              >
                <X size={16} />
              </button>
              <Explorer
                onNavigate={() => setMobileOpen(false)}
                onOpenCommands={() => {
                  setMobileOpen(false);
                  openPalette();
                }}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Drawing header: sheet number and title, with drafting details on the right (desktop) */}
      <div className="label-tech sticky top-0 z-20 hidden h-12 items-stretch border-b border-slate-300/20 bg-slate-950/90 backdrop-blur lg:flex [&>*]:flex [&>*]:items-center [&>*]:gap-2 [&>*]:px-5">
        {page && PageIcon && (
          <>
            <span className="border-r border-slate-300/20 font-semibold text-indigo-300">Sheet {page.sheet}</span>
            <span className="text-slate-100">
              <PageIcon size={14} className={page.item.color} />
              {page.item.label}
            </span>
          </>
        )}
        <span className="ml-auto border-l border-slate-300/20 text-slate-500">
          Section <span className="text-slate-300">{page?.group}</span>
        </span>
        <span className="border-l border-slate-300/20 text-slate-500">
          Date <span className="text-slate-300">{today}</span>
        </span>
        <span className="border-l border-slate-300/20 text-slate-500">
          Scale <span className="text-slate-300">1:1</span>
        </span>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </main>

      <StatusBar onOpenCommands={openPalette} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} commands={commands} />
      <Modal open={form !== null} onClose={closeForm} title={form?.title ?? ''}>
        {form?.render(closeForm)}
      </Modal>
    </div>
  );
}
