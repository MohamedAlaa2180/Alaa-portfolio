import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Briefcase, Building2, Calendar, ChevronDown, GraduationCap, MapPin, Wrench, Layers } from 'lucide-react';
import { activities, certifications, companies, education, experience, skills, tools } from '../data';
import { activitiesAr, certificationsAr, educationAr, experienceAr, skillCategoriesAr } from '../data.ar';
import { pick, useLang } from '../i18n';
import { btnSoundProps } from '../uiSounds';
import SectionHeading from './ui/SectionHeading';

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/';
const VISIBLE_ACHIEVEMENTS = 2;

const initials = (name) =>
  name
    .replace(/[^A-Za-z0-9 ]/g, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

const SubHeading = ({ icon: Icon, children }) => (
  <h3 className="mb-6 flex items-center gap-3 font-display text-2xl font-bold text-gold">
    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
      <Icon size={20} />
    </span>
    {children}
  </h3>
);

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.5, delay },
});

const TimelineItem = ({ job, jobAr, index }) => {
  const { t, lang } = useLang();
  const [open, setOpen] = useState(false);
  const achievements = pick(lang, job.achievements, jobAr?.achievements);
  const shown = open ? achievements : achievements.slice(0, VISIBLE_ACHIEVEMENTS);
  const current = index === 0;

  return (
    <motion.li {...reveal(0.05)} className="relative ps-10 sm:ps-12">
      <span
        className={`absolute start-[0.55rem] top-7 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-gold rtl:translate-x-1/2 ${
          current ? 'shadow-[0_0_0_5px_rgba(242,193,78,0.18),0_0_16px_rgba(242,193,78,0.8)]' : 'shadow-[0_0_0_4px_rgba(242,193,78,0.12)]'
        }`}
      />
      <article className="relative rounded-2xl border border-white/10 bg-white/[0.025] p-6 transition hover:border-gold/40 hover:bg-white/[0.04]">
        <span className="absolute end-5 top-5 flex h-12 w-12 items-center justify-center rounded-xl border border-gold/40 bg-[#0c2238] font-display text-sm font-extrabold text-white shadow-inner">
          {initials(job.company)}
        </span>
        <div className="pe-16">
          <p className="text-sm font-bold text-gold" dir="auto">
            {pick(lang, job.period, jobAr?.period)}
          </p>
          <h4 className="mt-1 font-display text-xl font-bold text-white">{pick(lang, job.position, jobAr?.position)}</h4>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm font-semibold text-primary">
            <span>{job.company}</span>
            <span className="text-slate-500">•</span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <MapPin size={13} />
              {pick(lang, job.location, jobAr?.location)}
            </span>
          </p>
        </div>

        <ul className="mt-4 space-y-2">
          <AnimatePresence initial={false}>
            {shown.map((a) => (
              <motion.li
                key={a}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex gap-3 text-[15px] text-slate-300"
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>{a}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        {achievements.length > VISIBLE_ACHIEVEMENTS && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-gold hover:underline"
            aria-expanded={open}
            {...btnSoundProps()}
          >
            {open ? t('expShowLess') : t('expShowMore')}
            <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
      </article>
    </motion.li>
  );
};

const CompanyTile = ({ company }) => {
  const [broken, setBroken] = useState(false);
  const content =
    company.logo && !broken ? (
      <img src={company.logo} alt={company.name} className="max-h-12 max-w-[80%] object-contain" onError={() => setBroken(true)} loading="lazy" />
    ) : (
      <span className="flex flex-col items-center gap-2">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 font-display text-sm font-bold text-slate-800 dark:text-white">
          {initials(company.name)}
        </span>
        <span className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">{company.name}</span>
      </span>
    );
  const cls =
    'card flex h-28 items-center justify-center p-4 transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10';
  return company.url ? (
    <a href={company.url} target="_blank" rel="noopener noreferrer" className={cls} title={company.name}>
      {content}
    </a>
  ) : (
    <div className={cls} title={company.name}>
      {content}
    </div>
  );
};

const ToolTile = ({ tool }) => {
  const [broken, setBroken] = useState(false);
  return (
    <div className="group card flex flex-col items-center justify-center gap-3 p-4 transition duration-300 hover:-translate-y-1 hover:border-primary/40">
      {tool.icon && !broken ? (
        <img
          src={`${DEVICON}${tool.icon}`}
          alt=""
          className={`h-10 w-10 transition duration-300 group-hover:scale-110 ${tool.invert ? 'dark:invert' : ''}`}
          onError={() => setBroken(true)}
          loading="lazy"
        />
      ) : (
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary text-[11px] font-bold text-slate-950">
          {tool.short ?? initials(tool.name)}
        </span>
      )}
      <span className="text-center text-xs font-medium text-slate-600 dark:text-slate-300">{tool.name}</span>
    </div>
  );
};

const Experience = () => {
  const { t, lang } = useLang();
  const certs = pick(lang, certifications, certificationsAr);

  return (
    <section id="experience" className="section">
      <div className="section-inner">
        <SectionHeading back={{ href: '#hero', label: t('backHome') }} title={t('expTitle')} subtitle={t('expSubtitle')} />

        {/* Career timeline */}
        <SubHeading icon={Briefcase}>{t('expCareer')}</SubHeading>
        <ol className="relative space-y-5 before:absolute before:start-[0.55rem] before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-gold before:via-gold/50 before:to-transparent">
          {experience.map((job, i) => (
            <TimelineItem key={job.company + job.period} job={job} jobAr={experienceAr[i]} index={i} />
          ))}
        </ol>

        {/* Education & activities */}
        <div className="mt-20 grid gap-6 lg:grid-cols-2">
          <motion.div {...reveal()} className="card p-6">
            <SubHeading icon={GraduationCap}>{t('expEducation')}</SubHeading>
            <div className="space-y-5">
              {education.map((edu, i) => (
                <div key={edu.degree} className="border-s-2 border-primary ps-4">
                  <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {pick(lang, edu.degree, educationAr[i]?.degree)}
                  </h4>
                  <p className="font-semibold text-sky-700 dark:text-primary">{pick(lang, edu.institution, educationAr[i]?.institution)}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400" dir="ltr">
                    <Calendar size={14} />
                    {edu.period}
                  </p>
                  {edu.details && (
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{pick(lang, edu.details, educationAr[i]?.details)}</p>
                  )}
                </div>
              ))}
              {certs?.length > 0 && (
                <ul className="flex flex-wrap gap-2 pt-2">
                  {certs.map((c) => (
                    <li key={c} className="chip">
                      <Award size={12} />
                      {c}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>

          <motion.div {...reveal(0.1)} className="card p-6">
            <SubHeading icon={Award}>{t('expActivities')}</SubHeading>
            <div className="space-y-5">
              {activities.map((act, i) => (
                <div key={act.role} className="border-s-2 border-secondary ps-4">
                  <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">{pick(lang, act.role, activitiesAr[i]?.role)}</h4>
                  <p className="text-sm font-semibold text-violet-600 dark:text-secondary">
                    {pick(lang, act.organization, activitiesAr[i]?.organization)}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{pick(lang, act.description, activitiesAr[i]?.description)}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Companies */}
        <motion.div {...reveal()} className="mt-20">
          <SubHeading icon={Building2}>{t('expCompanies')}</SubHeading>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {companies.map((c) => (
              <CompanyTile key={c.name} company={c} />
            ))}
          </div>
        </motion.div>

        {/* Tools */}
        <motion.div {...reveal()} className="mt-20">
          <SubHeading icon={Wrench}>{t('expTools')}</SubHeading>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-10" dir="ltr">
            {tools.map((tool) => (
              <ToolTile key={tool.name} tool={tool} />
            ))}
          </div>
        </motion.div>

        {/* Expertise */}
        <motion.div {...reveal()} className="mt-20">
          <SubHeading icon={Layers}>{t('expExpertise')}</SubHeading>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Object.entries(skills).map(([category, items], i) => (
              <motion.div key={category} {...reveal(i * 0.05)} className="card p-6 transition hover:border-primary/40">
                <h4 className="mb-4 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {pick(lang, category, skillCategoriesAr[category])}
                </h4>
                <ul className="flex flex-wrap gap-2" dir="ltr">
                  {items.map((s) => (
                    <li key={s} className="rounded-lg bg-slate-100 dark:bg-white/5 px-3 py-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {s}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Experience;
