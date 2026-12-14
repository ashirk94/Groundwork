import { parseISODate, type Certification } from '@groundwork/shared';
import { motion } from 'motion/react';
import { Award, CalendarDays, ExternalLink, Hash, RotateCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ACCENT, badgeLabel, cn, formatDate } from '@/lib/utils';
import { Chip } from '../ui/Badge';

export function certExpiryState(cert: Certification): 'expired' | 'expiring' | 'valid' | 'none' {
  if (!cert.expiryDate) return 'none';
  const days = (parseISODate(cert.expiryDate).getTime() - Date.now()) / 86_400_000;
  return days < 0 ? 'expired' : days < 120 ? 'expiring' : 'valid';
}

/** A badge-style card that flips in 3D (when it is the active card) to reveal credential details. */
export function CertificationCard({ cert, active }: { cert: Certification; active: boolean }) {
  const [flipped, setFlipped] = useState(false);
  const accent = ACCENT[cert.accent];
  const expiry = certExpiryState(cert);

  useEffect(() => {
    if (!active) setFlipped(false);
  }, [active]);

  return (
    <div className="h-[340px]" style={{ perspective: 1200 }}>
      <motion.div
        className="relative h-full w-full cursor-pointer"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 20 }}
        onClick={() => active && setFlipped((f) => !f)}
      >
        {/* Front */}
        <div className={cn('backface-hidden absolute inset-0 flex flex-col items-center overflow-hidden rounded-3xl border border-white/10 bg-slate-900 p-6 text-center shadow-2xl', active && `ring-1 ${accent.ring}`)}>
          <div className={cn('absolute inset-x-0 top-0 h-28 bg-gradient-to-br opacity-25', accent.gradient)} />
          {/* Badge medallion with a rotating ring */}
          <div className="relative mt-2 grid h-28 w-28 place-items-center">
            <motion.div
              className={cn('absolute inset-0 rounded-full bg-gradient-to-br p-[3px]', accent.gradient)}
              animate={active ? { rotate: 360 } : { rotate: 0 }}
              transition={active ? { duration: 12, repeat: Infinity, ease: 'linear' } : { duration: 0.6 }}
            >
              <div className="h-full w-full rounded-full border-4 border-dashed border-slate-900/60" />
            </motion.div>
            <div className={cn('relative grid h-22 w-22 place-items-center rounded-full bg-gradient-to-br shadow-lg', accent.gradient)}>
              <span className={cn('font-black tracking-tight text-white drop-shadow', badgeLabel(cert.issuer).length > 3 ? 'text-lg' : 'text-2xl')}>{badgeLabel(cert.issuer)}</span>
            </div>
          </div>
          <h3 className="relative mt-5 line-clamp-2 text-base font-semibold leading-snug text-white">{cert.name}</h3>
          <p className={cn('relative mt-1 text-sm', accent.text)}>{cert.issuer}</p>
          <div className="relative mt-auto flex flex-col items-center gap-2">
            {cert.status === 'in_progress' ? (
              <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-300">In progress</span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Award size={13} className="text-emerald-300" /> Earned {cert.issueDate && formatDate(cert.issueDate, { month: 'short', year: 'numeric' })}
              </span>
            )}
            {active && (
              <span className="inline-flex items-center gap-1 text-[0.75rem] text-slate-500">
                <RotateCw size={11} /> Click to flip
              </span>
            )}
          </div>
        </div>

        {/* Back */}
        <div
          className={cn('backface-hidden absolute inset-0 flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl', active && `ring-1 ${accent.ring}`)}
          style={{ transform: 'rotateY(180deg)' }}
        >
          <div className={cn('absolute inset-0 bg-gradient-to-br opacity-10', accent.gradient)} />
          <h3 className="relative text-sm font-semibold text-white">{cert.name}</h3>
          <dl className="relative mt-4 space-y-3 text-xs">
            {cert.issueDate && (
              <div className="flex items-center gap-2 text-slate-300">
                <CalendarDays size={13} className="text-slate-500" />
                <dt className="text-slate-500">Issued</dt>
                <dd className="ml-auto">{formatDate(cert.issueDate)}</dd>
              </div>
            )}
            {cert.expiryDate && (
              <div className="flex items-center gap-2 text-slate-300">
                <CalendarDays size={13} className="text-slate-500" />
                <dt className="text-slate-500">Expires</dt>
                <dd className={cn('ml-auto', expiry === 'expired' && 'text-rose-300', expiry === 'expiring' && 'text-amber-300')}>
                  {formatDate(cert.expiryDate)}
                  {expiry === 'expired' && ' (expired)'}
                </dd>
              </div>
            )}
            {cert.credentialId && (
              <div className="flex items-center gap-2 text-slate-300">
                <Hash size={13} className="text-slate-500" />
                <dt className="text-slate-500">Credential</dt>
                <dd className="ml-auto truncate font-mono">{cert.credentialId}</dd>
              </div>
            )}
          </dl>
          {cert.skills.length > 0 && (
            <div className="relative mt-5">
              <div className="mb-2 text-[0.75rem] uppercase tracking-wider text-slate-500">Skills</div>
              <div className="flex flex-wrap gap-1.5">
                {cert.skills.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            </div>
          )}
          {cert.credentialUrl && (
            <a
              href={cert.credentialUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className={cn('relative mt-auto inline-flex items-center gap-1.5 text-xs font-medium hover:text-white', accent.text)}
            >
              <ExternalLink size={13} /> Verify credential
            </a>
          )}
        </div>
      </motion.div>
    </div>
  );
}
