import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Bot, Gamepad2, Glasses, Globe, Monitor, Play, Smartphone, X } from 'lucide-react';
import { projects } from '../data';
import { useLang } from '../i18n';
import { btnSoundProps, playCloseCard, playOpenCard, projectCardSoundProps } from '../uiSounds';
import SectionHeading from './ui/SectionHeading';
import Modal from './ui/Modal';

// Which showcase tab a project belongs to.
export function projectCategory(p) {
  if (p.category === 'ai') return 'ai';
  if (p.category === 'web') return 'web';
  const text = [...p.tags, ...p.platform].join(' ');
  if (/\bVR\b|Virtual Reality|Meta Quest/i.test(text)) return 'vr';
  if (/Android|iOS/i.test(p.platform.join(' '))) return 'mobile';
  return 'pc';
}

// Newest first: by when a project ended, then when it started, from its
// `duration` text ("2026 · v1.0.5", "2024 - 2025", "October 2022 - April 2024").
// Projects with the same dates keep their order in data.js.
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function projectDates(p) {
  const points = [...(p.duration || '').matchAll(/(?:([A-Za-z]+)\s+)?((?:19|20)\d{2})/g)].map(([, month, year]) => {
    const m = month ? MONTHS.indexOf(month.slice(0, 3).toLowerCase()) : -1;
    return Number(year) * 12 + (m >= 0 ? m : 11);
  });
  return points.length ? { start: points[0], end: points[points.length - 1] } : { start: 0, end: 0 };
}

const newestFirst = (list) =>
  list
    .map((p, i) => ({ p, i, ...projectDates(p) }))
    .sort((a, b) => b.end - a.end || b.start - a.start || a.i - b.i)
    .map(({ p }) => p);

// The year (or year range) shown on a card.
const projectYears = (p) => {
  const years = [...new Set((p.duration || '').match(/(?:19|20)\d{2}/g) || [])];
  return years.length > 1 ? `${years[0]}–${years[years.length - 1]}` : years[0] || '';
};

const TABS = [
  { id: 'vr', key: 'worksVr', Icon: Glasses, tint: 'text-pink-400 border-pink-400/40 bg-pink-500/10' },
  { id: 'mobile', key: 'worksMobile', Icon: Smartphone, tint: 'text-amber-300 border-amber-300/40 bg-amber-400/10' },
  { id: 'pc', key: 'worksPc', Icon: Monitor, tint: 'text-violet-300 border-violet-300/40 bg-violet-400/10' },
  { id: 'ai', key: 'worksAi', Icon: Bot, tint: 'text-sky-300 border-sky-300/40 bg-sky-400/10' },
  { id: 'web', key: 'worksWeb', Icon: Globe, tint: 'text-emerald-300 border-emerald-300/40 bg-emerald-400/10' },
]
  .map((tab) => ({ ...tab, items: newestFirst(projects.filter((p) => projectCategory(p) === tab.id)) }))
  .filter((tab) => tab.items.length > 0);

let rememberedTab = TABS[0]?.id;

const ProjectCard = ({ project, onPlay }) => {
  const { t } = useLang();
  const [broken, setBroken] = useState(false);
  const video = project.videos?.[0];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3 }}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0d1729] transition duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-xl hover:shadow-black/40"
    >
      <div className="relative aspect-video overflow-hidden bg-dark-card">
        {project.thumbnail && !broken ? (
          <img
            src={project.thumbnail}
            alt={project.title}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            onError={() => setBroken(true)}
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-500">
            {project.category === 'ai' ? <Bot size={48} /> : project.category === 'web' ? <Globe size={48} /> : <Gamepad2 size={48} />}
          </div>
        )}
        <div className="absolute inset-0 bg-dark/10 transition group-hover:bg-dark/30" />
        {video ? (
          <button
            type="button"
            onClick={() => onPlay(project)}
            className="absolute start-1/2 top-1/2 z-10 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold/90 text-slate-950 shadow-[0_0_24px_rgba(242,193,78,0.55)] transition duration-300 hover:scale-110 hover:bg-gold rtl:translate-x-1/2"
            aria-label={`${t('worksPlay')}: ${project.title}`}
            {...btnSoundProps()}
          >
            <Play size={20} className="ms-0.5" fill="currentColor" />
          </button>
        ) : (
          <span className="absolute start-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-slate-950 opacity-0 transition group-hover:opacity-100 rtl:translate-x-1/2">
            <ArrowUpRight size={20} className="rtl:-scale-x-100" />
          </span>
        )}
      </div>

      <Link
        to={`/project/${project.id}`}
        className="flex flex-1 flex-col px-4 py-3.5 after:absolute after:inset-0 after:content-['']"
        aria-label={`${t('worksDetails')}: ${project.title}`}
        {...projectCardSoundProps()}
      >
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display font-bold text-white transition group-hover:text-gold">{project.title}</h3>
          {projectYears(project) && (
            <span className="shrink-0 text-xs font-semibold text-gold/80" dir="ltr">
              {projectYears(project)}
            </span>
          )}
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-slate-400">
          {project.shortDescription}
        </p>
      </Link>
    </motion.article>
  );
};

const Projects = () => {
  const { t } = useLang();
  const [activeId, setActiveId] = useState(rememberedTab);
  const [playing, setPlaying] = useState(null);
  const active = TABS.find((tab) => tab.id === activeId) ?? TABS[0];

  const select = (id) => {
    rememberedTab = id;
    setActiveId(id);
  };

  // The hero desk can open a tab directly.
  useEffect(() => {
    const onSelect = (e) => TABS.some((tab) => tab.id === e.detail) && select(e.detail);
    window.addEventListener('showcase:select', onSelect);
    return () => window.removeEventListener('showcase:select', onSelect);
  }, []);

  const play = (project) => {
    playOpenCard();
    setPlaying(project);
  };

  const stop = () => {
    playCloseCard();
    setPlaying(null);
  };

  return (
    <section id="projects" className="section">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-40 -start-40 h-96 w-96 rounded-full bg-brand/15 blur-[120px]" />
      </div>
      <div className="section-inner">
        <SectionHeading back={{ href: '#experience', label: t('backExperience') }} title={t('worksTitle')} subtitle={t('worksSubtitle')} />

        <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" role="tablist" aria-label={t('worksTitle')}>
          {TABS.map(({ id, key, Icon, tint, items }) => {
            const selected = id === active.id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="projects-panel"
                onClick={() => select(id)}
                className={`flex flex-col items-center gap-3 rounded-2xl border px-4 py-6 text-sm font-bold transition ${
                  selected
                    ? 'border-gold/80 bg-gold/[0.07] text-gold shadow-[0_0_30px_rgba(242,193,78,0.12)]'
                    : 'border-white/10 bg-white/[0.02] text-slate-300 hover:border-white/25 hover:text-white'
                }`}
                {...btnSoundProps()}
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl border ${tint}`}>
                  <Icon size={22} />
                </span>
                <span>
                  {t(key)} <span className="font-medium opacity-60">({items.length})</span>
                </span>
              </button>
            );
          })}
        </div>

        <div id="projects-panel" role="tabpanel">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {active.items.map((project) => (
                  <ProjectCard key={project.id} project={project} onPlay={play} />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <Modal
        open={!!playing}
        onClose={stop}
        label={playing?.title}
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl bg-black shadow-2xl"
      >
        {playing && (
          <>
            <video src={playing.videos[0]} poster={playing.thumbnail} controls autoPlay playsInline className="max-h-[80vh] w-full" />
            <div className="flex items-center justify-between gap-3 bg-slate-950 px-4 py-3">
              <p className="font-display font-semibold text-white">{playing.title}</p>
              <div className="flex items-center gap-2">
                <Link to={`/project/${playing.id}`} className="btn-primary px-4 py-2 text-sm" onClick={() => setPlaying(null)}>
                  {t('worksDetails')}
                </Link>
                <button type="button" onClick={stop} className="icon-btn text-white" aria-label={t('close')}>
                  <X size={20} />
                </button>
              </div>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
};

export default Projects;
