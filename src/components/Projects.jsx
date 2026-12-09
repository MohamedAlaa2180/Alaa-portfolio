import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Bot, Gamepad2, Glasses, LayoutGrid, Monitor, Play, Smartphone, X } from 'lucide-react';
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
  { id: 'all', key: 'worksAll', Icon: LayoutGrid },
  { id: 'vr', key: 'worksVr', Icon: Glasses },
  { id: 'mobile', key: 'worksMobile', Icon: Smartphone },
  { id: 'pc', key: 'worksPc', Icon: Monitor },
  { id: 'ai', key: 'worksAi', Icon: Bot },
]
  .map((tab) => ({
    ...tab,
    items: tab.id === 'all' ? projects : projects.filter((p) => projectCategory(p) === tab.id),
  }))
  .filter((tab) => tab.items.length > 0);

let rememberedTab = 'all';

const ProjectCard = ({ project, onPlay }) => {
  const { t, lang } = useLang();
  const [broken, setBroken] = useState(false);
  const video = project.videos?.[0];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-dark-card transition duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/10"
    >
      <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20">
        {project.thumbnail && !broken ? (
          <img
            src={project.thumbnail}
            alt={project.title}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
            onError={() => setBroken(true)}
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-500">
            {project.category === 'ai' ? <Bot size={56} /> : <Gamepad2 size={56} />}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-60 transition group-hover:opacity-90" />
        {video && (
          <button
            type="button"
            onClick={() => onPlay(project)}
            className="absolute inset-0 z-10 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-xl transition duration-300 hover:scale-110 hover:bg-primary group-hover:opacity-100 sm:opacity-0"
            aria-label={`${t('worksPlay')}: ${project.title}`}
            {...btnSoundProps()}
          >
            <Play size={26} className="ms-1" fill="currentColor" />
          </button>
        )}
        {project.company && (
          <span className="absolute start-3 top-3 rounded-full bg-slate-950/60 px-3 py-1 text-xs font-medium text-white backdrop-blur" dir="ltr">
            {project.company}
          </span>
        )}
      </div>

      <Link
        to={`/project/${project.id}`}
        className="flex flex-1 flex-col p-5 after:absolute after:inset-0 after:content-['']"
        {...projectCardSoundProps()}
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white transition group-hover:text-sky-700 dark:group-hover:text-primary">
            {project.title}
          </h3>
          <ArrowUpRight
            size={20}
            className="shrink-0 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary rtl:-scale-x-100"
          />
        </div>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {pick(lang, project.shortDescription, projectsAr[project.id]?.shortDescription)}
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5" dir="ltr">
          {project.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="chip">
              {tag}
            </span>
          ))}
        </div>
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
        <div className="absolute top-40 -start-40 h-96 w-96 rounded-full bg-secondary/10 blur-[120px]" />
      </div>
      <div className="section-inner">
        <SectionHeading eyebrow={t('navWorks')} title={t('worksTitle')} subtitle={t('worksSubtitle')} />

        <div className="no-scrollbar -mx-4 mb-10 flex justify-start gap-2 overflow-x-auto px-4 sm:justify-center" role="tablist" aria-label={t('worksTitle')}>
          {TABS.map(({ id, key, Icon, items }) => {
            const selected = id === active.id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="projects-panel"
                onClick={() => select(id)}
                className={`relative inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  selected ? 'text-slate-950' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
                {...btnSoundProps()}
              >
                {selected && (
                  <motion.span
                    layoutId="works-tab"
                    className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-primary to-secondary shadow-lg shadow-primary/25"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                {!selected && <span className="absolute inset-0 -z-20 rounded-xl border border-slate-200 dark:border-white/10" />}
                <Icon size={16} />
                {t(key)}
                <span className={`rounded-md px-1.5 text-xs ${selected ? 'bg-slate-950/15' : 'bg-slate-100 dark:bg-white/10'}`}>
                  {items.length}
                </span>
              </button>
            );
          })}
        </div>

        <motion.div id="projects-panel" role="tabpanel" layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {active.items.map((project) => (
              <ProjectCard key={project.id} project={project} onPlay={play} />
            ))}
          </AnimatePresence>
        </motion.div>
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
