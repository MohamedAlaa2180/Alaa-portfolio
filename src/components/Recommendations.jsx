import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Linkedin, Quote } from 'lucide-react';
import { recommendations } from '../data';
import { useLang } from '../i18n';
import { btnSoundProps, externalLinkSoundProps } from '../uiSounds';
import SectionHeading from './ui/SectionHeading';

const RecommendationCard = ({ rec }) => {
  const { t } = useLang();
  const [expanded, setExpanded] = useState(false);
  const long = rec.message.length > 320;

  return (
    <article className="card relative flex w-[min(86vw,24rem)] shrink-0 snap-start flex-col p-6 sm:w-[26rem]" dir="ltr">
      <Quote size={40} className="absolute end-5 top-5 text-primary/15" />
      <div className="mb-4 flex items-start gap-4">
        {rec.image ? (
          <img
            src={rec.image}
            alt=""
            className="h-14 w-14 rounded-full border-2 border-primary/40 object-cover"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.visibility = 'hidden';
            }}
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-lg font-bold text-primary">
            {rec.name?.charAt(0) || '?'}
          </div>
        )}
        <div className="min-w-0 flex-1 pe-8">
          <p className="flex items-center gap-1.5 font-display font-semibold text-slate-900 dark:text-white">
            <span className="line-clamp-1">{rec.name}</span>
            {rec.linkedin && (
              <a
                href={rec.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-primary"
                aria-label={`${rec.name} on LinkedIn`}
                {...externalLinkSoundProps()}
              >
                <Linkedin size={15} />
              </a>
            )}
          </p>
          {rec.title && <p className="mt-0.5 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{rec.title}</p>}
          {(rec.date || rec.relation) && (
            <p className="mt-1 line-clamp-2 text-xs text-slate-400 dark:text-slate-500">{[rec.date, rec.relation].filter(Boolean).join(' · ')}</p>
          )}
        </div>
      </div>
      <blockquote
        className={`flex-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300 ${
          long && !expanded ? 'line-clamp-[7]' : ''
        }`}
      >
        {rec.message}
      </blockquote>
      {long && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-3 self-start text-sm font-semibold text-sky-700 dark:text-primary hover:underline"
          {...btnSoundProps()}
        >
          {expanded ? t('recShowLess') : t('recReadMore')}
        </button>
      )}
    </article>
  );
};

export default function Recommendations() {
  const { t, isAr } = useLang();
  const scrollRef = useRef(null);

  // In RTL "next" content sits to the left.
  const scrollByDir = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    const delta = Math.min(el.clientWidth * 0.85, 440);
    el.scrollBy({ left: dir * delta, behavior: 'smooth' });
  };

  if (recommendations.length === 0) return null;

  const Arrow = ({ dir, Icon, label }) => (
    <button
      type="button"
      aria-label={label}
      onClick={() => scrollByDir(dir)}
      className="flex h-11 w-11 items-center justify-center rounded-full glass text-slate-700 dark:text-white transition hover:text-primary"
      {...btnSoundProps()}
    >
      <Icon size={20} />
    </button>
  );

  return (
    <section id="recommendations" className="section bg-white dark:bg-dark-light/40">
      <div className="section-inner">
        <SectionHeading eyebrow={t('navRecommendations')} title={t('recTitle')} subtitle={t('recSubtitle')} />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div ref={scrollRef} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4">
            {recommendations.map((rec) => (
              <RecommendationCard key={rec.id} rec={rec} />
            ))}
          </div>
          <div className="mt-6 flex justify-center gap-3" dir="ltr">
            <Arrow dir={-1} Icon={ChevronLeft} label={isAr ? 'التالي' : 'Previous'} />
            <Arrow dir={1} Icon={ChevronRight} label={isAr ? 'السابق' : 'Next'} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
