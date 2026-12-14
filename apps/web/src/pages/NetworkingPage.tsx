import { EVENT_TYPE_LABELS } from '@groundwork/shared';
import { AnimatePresence } from 'motion/react';
import { CalendarDays, Clock, Handshake, MessageSquare, Plus, Reply, Users, Video } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartLegend } from '@/components/charts/Charts';
import { EventForm, IntroForm, LinkedInForm } from '@/components/forms/NetworkingForms';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState, IconBubble, ListRow } from '@/components/ui/ListRow';
import { ModalButton } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Segmented } from '@/components/ui/Segmented';
import { StatCard } from '@/components/ui/StatCard';
import { useCollection, useRemove } from '@/lib/hooks';
import { byDateDesc, inWeek, sum, weeklySeries } from '@/lib/stats';
import { formatDate, formatMinutes, toHours } from '@/lib/utils';

type Tab = 'events' | 'linkedin' | 'intros';

export function NetworkingPage() {
  const { data: events = [] } = useCollection('events');
  const { data: linkedin = [] } = useCollection('linkedin');
  const { data: intros = [] } = useCollection('intros');
  const removeEvent = useRemove('events');
  const removeLinkedIn = useRemove('linkedin');
  const removeIntro = useRemove('intros');
  const [tab, setTab] = useState<Tab>('events');

  const s = useMemo(() => {
    const messages = weeklySeries(linkedin, (l) => l.messagesSent);
    const calls = weeklySeries(intros, () => 1);
    const totalMessages = sum(linkedin, (l) => l.messagesSent);
    const totalReplies = sum(linkedin, (l) => l.repliesReceived);
    return {
      chart: messages.map((m, i) => ({ label: m.label, messages: m.value, intros: calls[i].value })),
      eventHours: toHours(sum(events, (e) => e.minutes)),
      contacts: sum(events, (e) => e.contactsMade),
      totalMessages,
      messagesThisWeek: sum(inWeek(linkedin), (l) => l.messagesSent),
      replyRate: totalMessages ? Math.round((totalReplies / totalMessages) * 100) : 0,
      introMinutes: sum(intros, (i) => i.minutes),
    };
  }, [events, linkedin, intros]);

  return (
    <div>
      <PageHeader
        eyebrow="Connections"
        title="Networking"
        description="Events, LinkedIn outreach and video call introductions with people in the industry."
        actions={
          <>
            <ModalButton label="Event" variant="secondary" icon={<Plus size={15} />} title="Log a networking event">
              {(close) => <EventForm onDone={close} />}
            </ModalButton>
            <ModalButton label="LinkedIn messages" variant="secondary" icon={<Plus size={15} />} title="Log LinkedIn messages">
              {(close) => <LinkedInForm onDone={close} />}
            </ModalButton>
            <ModalButton label="Video intro" icon={<Plus size={15} />} title="Log a video call introduction">
              {(close) => <IntroForm onDone={close} />}
            </ModalButton>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Events attended" value={events.length} icon={<CalendarDays size={16} />} accent="text-rose-300 bg-rose-400/10" hint={`${s.eventHours}h · ${s.contacts} new contacts`} />
        <StatCard label="LinkedIn messages" value={s.totalMessages} icon={<MessageSquare size={16} />} accent="text-sky-300 bg-sky-400/10" hint={`${s.messagesThisWeek} this week`} delay={0.05} />
        <StatCard label="Reply rate" value={s.replyRate} suffix="%" icon={<Reply size={16} />} accent="text-violet-300 bg-violet-400/10" hint="replies ÷ messages" delay={0.1} />
        <StatCard label="Video intros" value={intros.length} icon={<Video size={16} />} accent="text-slate-100 bg-slate-100/10" hint={`${formatMinutes(s.introMinutes)} on calls`} delay={0.15} />
      </div>

      <Card className="mt-4" delay={0.1}>
        <CardHeader
          title="Weekly outreach"
          subtitle="LinkedIn messages sent and video intros, last 12 weeks"
          action={<ChartLegend items={[{ label: 'Messages', color: '#ff7b72' }, { label: 'Video intros', color: '#e6eef9' }]} />}
        />
        <ResponsiveContainer width="100%" height={240}>
          <ComposedChart data={s.chart} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgb(255 255 255 / 0.06)" vertical={false} />
            <XAxis dataKey="label" stroke="#9db6d9" fontSize={13} tickLine={false} axisLine={false} interval="preserveStartEnd" />
            <YAxis yAxisId="l" stroke="#9db6d9" fontSize={13} tickLine={false} axisLine={false} allowDecimals={false} />
            <YAxis yAxisId="r" orientation="right" stroke="#9db6d9" fontSize={13} tickLine={false} axisLine={false} allowDecimals={false} width={24} />
            <Tooltip
              contentStyle={{ background: '#0b182c', border: '1px solid rgb(255 255 255 / 0.1)', borderRadius: 12, fontSize: 12 }}
              labelStyle={{ color: '#d0dff2', fontWeight: 600 }}
              cursor={{ fill: 'rgb(255 255 255 / 0.04)' }}
            />
            <Bar yAxisId="l" dataKey="messages" name="Messages" fill="#ff7b72" radius={[6, 6, 0, 0]} animationDuration={900} />
            <Line yAxisId="r" dataKey="intros" name="Video intros" stroke="#e6eef9" strokeWidth={2} dot={{ r: 3, fill: '#050b15', stroke: '#e6eef9', strokeWidth: 2 }} type="monotone" animationDuration={1200} />
          </ComposedChart>
        </ResponsiveContainer>
      </Card>

      <Card className="mt-4" delay={0.15}>
        <div className="mb-4">
          <Segmented<Tab>
            value={tab}
            onChange={setTab}
            options={[
              { value: 'events', label: 'Events', count: events.length },
              { value: 'linkedin', label: 'LinkedIn', count: linkedin.length },
              { value: 'intros', label: 'Video intros', count: intros.length },
            ]}
          />
        </div>

        <ul className="-mx-2 space-y-0.5">
          <AnimatePresence initial={false} mode="popLayout">
            {tab === 'events' &&
              [...events].sort(byDateDesc).map((e) => (
                <ListRow
                  key={e.id}
                  icon={<IconBubble className="bg-rose-400/10 text-rose-300"><Users size={16} /></IconBubble>}
                  title={e.name}
                  meta={`${formatDate(e.date)}${e.location ? ` · ${e.location}` : ''}${e.notes ? ` · ${e.notes}` : ''}`}
                  right={
                    <div className="hidden items-center gap-2 sm:flex">
                      <Badge>{EVENT_TYPE_LABELS[e.type]}</Badge>
                      <Badge><Clock size={11} /> {formatMinutes(e.minutes)}</Badge>
                      <Badge><Handshake size={11} /> {e.contactsMade}</Badge>
                    </div>
                  }
                  edit={{ title: 'Edit networking event', form: (close) => <EventForm initial={e} onDone={close} /> }}
                  onDelete={() => removeEvent.mutate(e.id)}
                />
              ))}
            {tab === 'linkedin' &&
              [...linkedin].sort(byDateDesc).map((l) => (
                <ListRow
                  key={l.id}
                  icon={<IconBubble className="bg-sky-400/10 text-sky-300"><MessageSquare size={16} /></IconBubble>}
                  title={`${l.messagesSent} message${l.messagesSent === 1 ? '' : 's'} sent`}
                  meta={`${formatDate(l.date)}${l.notes ? ` · ${l.notes}` : ''}`}
                  right={<Badge><Reply size={11} /> {l.repliesReceived} replies</Badge>}
                  edit={{ title: 'Edit LinkedIn messages', form: (close) => <LinkedInForm initial={l} onDone={close} /> }}
                  onDelete={() => removeLinkedIn.mutate(l.id)}
                />
              ))}
            {tab === 'intros' &&
              [...intros].sort(byDateDesc).map((i) => (
                <ListRow
                  key={i.id}
                  icon={<IconBubble className="bg-slate-100/10 text-slate-100"><Video size={16} /></IconBubble>}
                  title={`${i.contactName}${i.role ? ` · ${i.role}` : ''} @ ${i.company}`}
                  meta={`${formatDate(i.date)}${i.notes ? ` · ${i.notes}` : ''}`}
                  right={<Badge><Clock size={11} /> {formatMinutes(i.minutes)}</Badge>}
                  edit={{ title: 'Edit video call introduction', form: (close) => <IntroForm initial={i} onDone={close} /> }}
                  onDelete={() => removeIntro.mutate(i.id)}
                />
              ))}
          </AnimatePresence>
        </ul>
        {tab === 'events' && events.length === 0 && <EmptyState title="No events yet">Log a meetup, career fair or webinar.</EmptyState>}
        {tab === 'linkedin' && linkedin.length === 0 && <EmptyState title="No LinkedIn outreach yet" />}
        {tab === 'intros' && intros.length === 0 && <EmptyState title="No video intros yet" />}
      </Card>
    </div>
  );
}
