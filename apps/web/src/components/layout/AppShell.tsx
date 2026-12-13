import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Award,
  Briefcase,
  FolderKanban,
  Menu,
  RotateCcw,
  Sparkles,
  Terminal,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, useLocation, useOutlet } from 'react-router';
import { DEMO_MODE } from '@/lib/api';
import { useResetDemo } from '@/lib/hooks';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  color: string;
}

const NAV: { heading: string; items: NavItem[] }[] = [
  {
    heading: 'Dashboards',
    items: [
      { to: '/progress', label: 'Progress', icon: Activity, color: 'text-indigo-300' },
      { to: '/portfolio', label: 'Portfolio', icon: Sparkles, color: 'text-fuchsia-300' },
    ],
  },
  {
    heading: 'Categories',
    items: [
      { to: '/networking', label: 'Networking', icon: Users, color: 'text-emerald-300' },
      { to: '/coding', label: 'Coding Challenges', icon: Terminal, color: 'text-cyan-300' },
      { to: '/projects', label: 'Projects', icon: FolderKanban, color: 'text-violet-300' },
      { to: '/experience', label: 'Job Experience', icon: Briefcase, color: 'text-sky-300' },
      { to: '/certifications', label: 'Certifications', icon: Award, color: 'text-amber-300' },
    ],
  },
];

function Logo() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <img src="/favicon.svg" alt="" className="h-8 w-8" />
      <div>
        <div className="text-sm font-bold tracking-tight text-white">Groundwork</div>
        <div className="text-[10px] text-slate-500">Tech job progress</div>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const reset = useResetDemo();
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Logo />
      <nav className="flex flex-col gap-6">
        {NAV.map((group) => (
          <div key={group.heading}>
            <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{group.heading}</div>
            <ul className="flex flex-col gap-0.5">
              {group.items.map(({ to, label, icon: Icon, color }) => (
                <li key={to}>
                  <NavLink to={to} onClick={onNavigate} className="relative block">
                    {({ isActive }) => (
                      <span
                        className={cn(
                          'relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
                          isActive ? 'text-white' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200',
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="nav-active"
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/10 to-white/[0.03] ring-1 ring-white/10"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          />
                        )}
                        <Icon size={17} className={cn('relative', isActive ? color : '')} />
                        <span className="relative font-medium">{label}</span>
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {DEMO_MODE && (
        <div className="mt-auto rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
            </span>
            Demo mode
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Sample data, saved only in this browser. Add, delete and explore freely.
          </p>
          <button
            type="button"
            disabled={reset.isPending}
            onClick={() => confirm('Reset all demo data back to the sample data?') && reset.mutate()}
            className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-300 hover:text-amber-200 disabled:opacity-50"
          >
            <RotateCcw size={12} className={reset.isPending ? 'animate-spin' : ''} />
            Reset demo data
          </button>
        </div>
      )}
    </div>
  );
}

export function AppShell() {
  const location = useLocation();
  const outlet = useOutlet();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="min-h-screen lg:pl-64">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/[0.06] bg-slate-950/60 backdrop-blur-xl lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile top bar + drawer */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.06] bg-slate-950/80 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo />
        <button type="button" aria-label="Open menu" onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-slate-300 hover:bg-white/5">
          <Menu size={20} />
        </button>
      </header>
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-white/10 bg-slate-950 lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            >
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-4 rounded-lg p-2 text-slate-400 hover:bg-white/5"
              >
                <X size={18} />
              </button>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
