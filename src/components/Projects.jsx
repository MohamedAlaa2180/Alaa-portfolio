import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Bot, Gamepad2, Glasses, Monitor, Play, Smartphone, X } from 'lucide-react';
import { projects } from '../data';
import { projectsAr } from '../data.ar';
import { pick, useLang } from '../i18n';
import { btnSoundProps, playCloseCard, playOpenCard, projectCardSoundProps } from '../uiSounds';
import SectionHeading from './ui/SectionHeading';
import Modal from './ui/Modal';

// Which showcase tab a project belongs to.
export function projectCategory(p) {
  if (p.category === 'ai') return 'ai';
  const text = [...p.tags, ...p.platform].join(' ');
  if (/\bVR\b|Virtual Reality|Meta Quest/i.test(text)) return 'vr';
  if (/Android|iOS/i.test(p.platform.join(' '))) return 'mobile';
  return 'pc';
}

const TABS = [
  { id: 'vr', key: 'worksVr', Icon: Glasses, tint: 'text-pink-400 border-pink-400/40 bg-pink-500/10' },
  { id: 'mobile', key: 'worksMobile', Icon: Smartphone, tint: 'text-amber-300 border-amber-300/40 bg-amber-400/10' },
  { id: 'pc', key: 'worksPc', Icon: Monitor, tint: 'text-violet-300 border-violet-300/40 bg-violet-400/10' },
  { id: 'ai', key: 'worksAi', Icon: Bot, tint: 'text-sky-300 border-sky-300/40 bg-sky-400/10' },
]
  .map((tab) => ({ ...tab, items: projects.filter((p) => projectCategory(p) === tab.id) }))
  .filter((tab) => tab.items.length > 0);

// Projects of a tab, grouped by studio / company in first-seen order.
function groupByCompany(items) {
  const groups = new Map();
  items.forEach((p) => {
    const key = p.company || 'Other';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  });
  return [...groups.entries()].map(([company, list]) => ({
    company,
    items: list,
    platforms: [...new Set(list.flatMap((p) => p.platform.map((x) => x.replace(/\s*\(.*\)/, ''))))].slice(0, 4),
  }));
}

const initials = (name) =>
  name
    .replace(/\(.*\)/, '')
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .split(' ')
    .filter(Boolean)
    .slice(0, 3)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

let rememberedTab = TABS[0]?.id;

const ProjectCard = ({ project, onPlay }) => {
  const { t, lang } = useLang();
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
            {project.category === 'ai' ? <Bot size={48} /> : <Gamepad2 size={48} />}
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
        <h3 className="font-display font-bold text-white transition group-hover:text-gold">{project.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-400">
          {pick(lang, project.shortDescription, projectsAr[project.id]?.shortDescription)}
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

        <div className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-4" role="tablist" aria-label={t('worksTitle')}>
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

        <div id="projects-panel" role="tabpanel" className="space-y-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {groupByCompany(active.items).map((group) => (
                <div key={group.company} className="rounded-3xl border border-white/10 bg-white/[0.015] p-4 sm:p-5">
                  <div className="mb-5 flex items-center justify-between gap-4 rounded-2xl border border-gold/60 bg-gradient-to-r from-gold/[0.07] to-transparent px-5 py-4">
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-extrabold text-white" dir="auto">
                        {group.company}
                      </h3>
                      <p className="mt-0.5 text-sm font-semibold text-gold" dir="ltr">
                        {group.items.length} {t('worksCount')} · {group.platforms.join(' · ')}
                      </p>
                    </div>
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-[#0c2238] font-display text-sm font-extrabold text-white">
                      {initials(group.company)}
                    </span>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {group.items.map((project) => (
                      <ProjectCard key={project.id} project={project} onPlay={play} />
                    ))}
                  </div>
                </div>
              ))}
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
