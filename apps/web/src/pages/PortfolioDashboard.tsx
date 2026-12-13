import { DEMO_PROFILE, JOB_CATEGORY_LABELS } from '@groundwork/shared';
import { motion } from 'motion/react';
import { ArrowRight, Award, Briefcase, FolderKanban, MapPin, Target } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router';
import { CertificationCard } from '@/components/cards/CertificationCard';
import { ProjectCard } from '@/components/cards/ProjectCard';
import { Carousel3D } from '@/components/carousel/Carousel3D';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { AnimatedNumber } from '@/components/ui/StatCard';
import { useAllData } from '@/lib/hooks';
import { cn, formatDuration, formatMonthYear, initials, JOB_CATEGORY_STYLE, monthsBetween, toHours } from '@/lib/utils';

export function PortfolioDashboard() {
  const d = useAllData();
  const profile = DEMO_PROFILE;

  const s = useMemo(() => {
    const hoursByProject = new Map<string, number>();
    for (const ps of d.projectSessions) hoursByProject.set(ps.projectId, (hoursByProject.get(ps.projectId) ?? 0) + ps.minutes);
    const featured = d.projects.filter((p) => p.featured);
    const jobs = [...d.jobs].sort((a, b) => (b.endDate ?? '9999').localeCompare(a.endDate ?? '9999') || b.startDate.localeCompare(a.startDate));
    const totalMonths = d.jobs.reduce((acc, j) => acc + monthsBetween(j.startDate, j.endDate), 0);

    // Skill frequency across jobs, projects and certifications.
    const skills = new Map<string, number>();
    for (const list of [...d.jobs.map((j) => j.skills), ...d.projects.map((p) => p.techStack), ...d.certifications.map((c) => c.skills)]) {
      for (const sk of list) skills.set(sk, (skills.get(sk) ?? 0) + 1);
    }
    const topSkills = [...skills.entries()].sort((a, b) => b[1] - a[1]).slice(0, 24);

    return {
      hoursByProject,
      carouselProjects: featured.length >= 2 ? featured : d.projects,
      jobs,
      years: totalMonths / 12,
      certsEarned: d.certifications.filter((c) => c.status === 'earned').length,
      topSkills,
      maxSkill: topSkills[0]?.[1] ?? 1,
    };
  }, [d]);

  return (
    <div>
      <PageHeader eyebrow="Dashboard" title="Portfolio" description="What you've built, earned and done. This is the page to show recruiters." />

      {/* Profile hero */}
      <Card className="relative overflow-hidden p-0">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-fuchsia-500/10 to-cyan-500/20" />
        <motion.div
          className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl"
          animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="relative flex flex-col gap-6 p-6 md:flex-row md:items-center md:p-8">
          <motion.div
            initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.1 }}
            className="grid h-24 w-24 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-indigo-400 via-violet-500 to-cyan-400 text-3xl font-black text-white shadow-2xl shadow-indigo-500/30"
          >
            {initials(profile.name)}
          </motion.div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white">{profile.name}</h2>
            <p className="mt-1 text-sm font-medium text-indigo-200">{profile.headline}</p>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">{profile.bio}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge>
                <MapPin size={11} /> {profile.location}
              </Badge>
              {profile.targetRoles.map((r) => (
                <Badge key={r} className="border-indigo-400/30 bg-indigo-400/10 text-indigo-200">
                  <Target size={11} /> {r}
                </Badge>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-6 md:gap-8">
            {[
              { label: 'Projects', value: d.projects.length, decimals: 0 },
              { label: 'Certifications', value: s.certsEarned, decimals: 0 },
              { label: 'Years in tech', value: s.years, decimals: 1 },
            ].map((x) => (
              <div key={x.label} className="text-center">
                <div className="text-3xl font-bold text-white tabular-nums">
                  <AnimatedNumber value={x.value} decimals={x.decimals} />
                </div>
                <div className="mt-1 text-[11px] text-slate-400">{x.label}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Projects carousel */}
      <section className="mt-10">
        <SectionTitle icon={<FolderKanban size={18} />} title="Featured projects" to="/projects" color="text-violet-300" />
        <Carousel3D
          label="Featured projects"
          items={s.carouselProjects}
          getKey={(p) => p.id}
          cardWidth={330}
          height={430}
          renderItem={(p, active) => <ProjectCard project={p} active={active} hours={toHours(s.hoursByProject.get(p.id) ?? 0)} />}
        />
      </section>

      {/* Certifications carousel */}
      <section className="mt-12">
        <SectionTitle icon={<Award size={18} />} title="Certifications" to="/certifications" color="text-amber-300" />
        <Carousel3D
          label="Certifications"
          items={d.certifications}
          getKey={(c) => c.id}
          cardWidth={280}
          height={370}
          spacing={200}
          autoPlayMs={6000}
          renderItem={(c, active) => <CertificationCard cert={c} active={active} />}
        />
      </section>

      <div className="mt-12 grid gap-4 lg:grid-cols-5">
        {/* Experience preview */}
        <Card className="lg:col-span-3">
          <CardHeader
            icon={<Briefcase size={18} className="text-sky-300" />}
            title="Experience"
            subtitle={`${formatDuration(Math.round(s.years * 12))} across ${d.jobs.length} roles`}
            action={
              <Link to="/experience" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
                View all <ArrowRight size={13} />
              </Link>
            }
          />
          <ol className="relative ml-2 space-y-5 border-l border-white/10 pl-6">
            {s.jobs.slice(0, 4).map((j, i) => (
              <motion.li key={j.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }} className="relative">
                <span className={cn('absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-slate-950', j.endDate ? 'bg-slate-500' : 'bg-emerald-400 shadow-[0_0_12px] shadow-emerald-400')} />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-white">{j.title}</span>
                  <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-medium', JOB_CATEGORY_STYLE[j.category])}>{JOB_CATEGORY_LABELS[j.category]}</span>
                </div>
                <div className="mt-0.5 text-xs text-slate-400">
                  {j.company} · {formatMonthYear(j.startDate)} – {j.endDate ? formatMonthYear(j.endDate) : 'Present'}
                </div>
              </motion.li>
            ))}
          </ol>
        </Card>

        {/* Skills cloud */}
        <Card className="lg:col-span-2" delay={0.1}>
          <CardHeader title="Skills" subtitle="From your jobs, projects and certifications" />
          <div className="flex flex-wrap gap-2">
            {s.topSkills.map(([skill, n], i) => {
              const weight = n / s.maxSkill;
              return (
                <motion.span
                  key={skill}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 + i * 0.025, type: 'spring', stiffness: 300, damping: 18 }}
                  whileHover={{ scale: 1.08, y: -2 }}
                  className="cursor-default rounded-lg border px-2.5 py-1 font-medium"
                  style={{
                    fontSize: 11 + weight * 5,
                    borderColor: `rgb(129 140 248 / ${0.15 + weight * 0.4})`,
                    background: `rgb(129 140 248 / ${0.05 + weight * 0.18})`,
                    color: weight > 0.6 ? '#e0e7ff' : '#cbd5e1',
                  }}
                >
                  {skill}
                </motion.span>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

function SectionTitle({ icon, title, to, color }: { icon: ReactNode; title: string; to: string; color: string }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
        <span className={color}>{icon}</span>
        {title}
      </h2>
      <Link to={to} className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        Manage <ArrowRight size={13} />
      </Link>
    </div>
  );
}
