import { CERT_STATUS_LABELS, type CertStatus } from '@groundwork/shared';
import { AnimatePresence, motion } from 'motion/react';
import { AlarmClock, Award, BadgeCheck, Hourglass, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { CertificationCard, certExpiryState } from '@/components/cards/CertificationCard';
import { Carousel3D } from '@/components/carousel/Carousel3D';
import { CertificationForm } from '@/components/forms/PortfolioForms';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/ListRow';
import { EditButton, ModalButton } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Segmented } from '@/components/ui/Segmented';
import { StatCard } from '@/components/ui/StatCard';
import { useCollection, useRemove } from '@/lib/hooks';
import { ACCENT, badgeLabel, cn, formatDate } from '@/lib/utils';

export function CertificationsPage() {
  const { data: certs = [] } = useCollection('certifications');
  const remove = useRemove('certifications');
  const [filter, setFilter] = useState<CertStatus | 'all'>('all');

  const earned = certs.filter((c) => c.status === 'earned');
  const inProgress = certs.filter((c) => c.status === 'in_progress');
  const attention = certs.filter((c) => ['expiring', 'expired'].includes(certExpiryState(c)));
  const visible = certs.filter((c) => filter === 'all' || c.status === filter);

  return (
    <div>
      <PageHeader
        eyebrow="Credentials"
        title="Certifications"
        description="Credentials you've earned and the ones you're working toward. Click the front card to flip it."
        actions={
          <ModalButton label="Add certification" icon={<Plus size={15} />} title="Add a certification">
            {(close) => <CertificationForm onDone={close} />}
          </ModalButton>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Earned" value={earned.length} icon={<BadgeCheck size={16} />} accent="text-emerald-300 bg-emerald-400/10" />
        <StatCard label="In progress" value={inProgress.length} icon={<Hourglass size={16} />} accent="text-violet-300 bg-violet-400/10" delay={0.05} />
        <StatCard label="Issuers" value={new Set(certs.map((c) => c.issuer)).size} icon={<Award size={16} />} accent="text-indigo-300 bg-indigo-400/10" delay={0.1} />
        <StatCard label="Need attention" value={attention.length} icon={<AlarmClock size={16} />} accent="text-rose-300 bg-rose-400/10" hint="expired or expiring soon" delay={0.15} />
      </div>

      {certs.length > 0 && (
        <section className="mt-8">
          <Carousel3D
            label="Certifications"
            items={certs}
            getKey={(c) => c.id}
            cardWidth={280}
            height={370}
            spacing={200}
            autoPlayMs={6000}
            renderItem={(c, active) => <CertificationCard cert={c} active={active} />}
          />
        </section>
      )}

      <Card className="mt-8">
        <CardHeader
          title="All certifications"
          action={
            <Segmented
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all' as const, label: 'All', count: certs.length },
                { value: 'earned' as const, label: CERT_STATUS_LABELS.earned, count: earned.length },
                { value: 'in_progress' as const, label: CERT_STATUS_LABELS.in_progress, count: inProgress.length },
              ]}
            />
          }
        />
        {visible.length === 0 && <EmptyState title="Nothing here yet" />}
        <motion.div layout className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {visible.map((c) => {
              const expiry = certExpiryState(c);
              return (
                <motion.div
                  key={c.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3"
                >
                  <div className={cn('grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[0.6875rem] font-bold text-white', ACCENT[c.accent].gradient)}>
                    {badgeLabel(c.issuer)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-white" title={c.name}>
                      {c.name}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[0.75rem] text-slate-500">
                      <span className="truncate">{c.issuer}</span>
                      {c.status === 'in_progress' ? (
                        <span className="text-amber-300">In progress</span>
                      ) : expiry === 'expired' ? (
                        <span className="text-rose-300">Expired</span>
                      ) : expiry === 'expiring' ? (
                        <span className="text-amber-300">Expires {formatDate(c.expiryDate!)}</span>
                      ) : (
                        c.issueDate && <span>{formatDate(c.issueDate, { month: 'short', year: 'numeric' })}</span>
                      )}
                    </div>
                  </div>
                  <EditButton title="Edit certification" label={`Edit ${c.name}`}>
                    {(close) => <CertificationForm initial={c} onDone={close} />}
                  </EditButton>
                  <Button
                    variant="danger"
                    size="icon"
                    aria-label={`Delete ${c.name}`}
                    className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                    onClick={() => confirm(`Delete "${c.name}"?`) && remove.mutate(c.id)}
                  >
                    <Trash2 size={14} />
                  </Button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </Card>
    </div>
  );
}
