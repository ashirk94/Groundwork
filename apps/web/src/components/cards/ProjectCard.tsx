import { PROJECT_STATUS_LABELS, type Project } from '@groundwork/shared';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import { Clock, ExternalLink, GitBranch } from 'lucide-react';
import type { MouseEvent } from 'react';
import { ACCENT, cn, initials } from '@/lib/utils';
import { Chip } from '../ui/Badge';

const STATUS_DOT = { planning: 'bg-slate-400', in_progress: 'bg-amber-400', completed: 'bg-emerald-400' } as const;

/** Project card with generated gradient art, a mouse-follow spotlight and tilt when active. */
export function ProjectCard({ project, active, hours }: { project: Project; active: boolean; hours?: number }) {
  const accent = ACCENT[project.accent];
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const rx = useSpring(0, { stiffness: 200, damping: 20 });
  const ry = useSpring(0, { stiffness: 200, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(240px circle at ${mx}% ${my}%, rgb(255 255 255 / 0.14), transparent 70%)`;

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!active) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 100;
    const py = ((e.clientY - r.top) / r.height) * 100;
    mx.set(px);
    my.set(py);
    ry.set((px - 50) / 6);
    rx.set(-(py - 50) / 6);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{
        rotateX: rx,
        rotateY: ry,
        transformStyle: 'preserve-3d',
        boxShadow: active ? `0 25px 80px -24px ${accent.hex}` : '0 20px 40px -20px rgb(0 0 0 / 0.6)',
      }}
      className={cn(
        'group relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900 transition-shadow duration-500',
        active && `ring-1 ${accent.ring}`,
      )}
    >
      {/* Generated art */}
      <div className={cn('relative h-40 overflow-hidden bg-gradient-to-br', accent.gradient)}>
        <div className="grid-pattern absolute inset-0 opacity-40" />
        <motion.div
          className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/25 blur-2xl"
          animate={active ? { x: [0, -20, 0], y: [0, 15, 0] } : {}}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-black/25 blur-2xl"
          animate={active ? { x: [0, 25, 0] } : {}}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="absolute bottom-4 left-5 font-mono text-5xl font-black tracking-tighter text-white/90 drop-shadow-lg" style={{ transform: 'translateZ(40px)' }}>
          {initials(project.title) || project.title.slice(0, 2)}
        </div>
        <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-black/30 px-2.5 py-1 text-[0.75rem] font-medium text-white backdrop-blur-md">
          <span className={cn('h-1.5 w-1.5 rounded-full', STATUS_DOT[project.status])} />
          {PROJECT_STATUS_LABELS[project.status]}
        </div>
        {/* Shine sweep on hover */}
        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
      </div>

      <div className="relative p-5">
        <h3 className="text-lg font-semibold text-white">{project.title}</h3>
        <p className="mt-1.5 line-clamp-2 min-h-10 text-sm text-slate-400">{project.summary}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 5).map((t) => (
            <Chip key={t}>{t}</Chip>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            {hours != null && (
              <>
                <Clock size={13} /> {hours}h logged
              </>
            )}
          </span>
          <div className="flex gap-3">
            {project.repoUrl && (
              <a href={project.repoUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className={cn('inline-flex items-center gap-1 hover:text-white', accent.text)}>
                <GitBranch size={13} /> Code
              </a>
            )}
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className={cn('inline-flex items-center gap-1 hover:text-white', accent.text)}>
                <ExternalLink size={13} /> Live
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Mouse-follow spotlight */}
      {active && <motion.div className="pointer-events-none absolute inset-0" style={{ background: spotlight }} />}
    </motion.div>
  );
}
