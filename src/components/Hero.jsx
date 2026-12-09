import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView } from 'framer-motion';
import { ArrowDown, FileText, Github, Linkedin, Mail } from 'lucide-react';
import { personalInfo, personas, stats } from '../data';
import { personalInfoAr } from '../data.ar';
import { pick, useLang } from '../i18n';
import { useUi } from '../ui';
import { btnSoundProps, externalLinkSoundProps } from '../uiSounds';
import WhatsappIcon from './ui/WhatsappIcon';

const ROTATE_MS = 2800;

const Counter = ({ value, suffix }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums" dir="ltr">
      {suffix === '+' ? '+' : ''}
      {display}
      {suffix !== '+' ? suffix : ''}
    </span>
  );
};

/** Circular portrait that cycles through the persona photos and role labels. */
const PersonaPortrait = ({ lang }) => {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState({});
  const persona = personas[index];

  // The photo shown is the current persona's, or the last persona photo before it.
  const withImages = personas.map((p, i) => ({ ...p, i })).filter((p) => p.image && !failed[p.id]);
  const photo =
    [...withImages].reverse().find((p) => p.i <= index) ?? withImages[withImages.length - 1];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % personas.length), ROTATE_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[26rem]">
      {/* Glow and rings */}
      <div className="absolute inset-[8%] rounded-full bg-gradient-to-br from-primary/25 via-transparent to-gold/25 blur-2xl" />
      <motion.div
        className="absolute inset-[4%] rounded-full border border-dashed border-gold/25"
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
      />
      <div className="absolute inset-[10%] rounded-full border border-primary/20" />

      {/* HUD crosshair */}
      <div className="absolute inset-x-[2%] top-1/2 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      <div className="absolute inset-y-[2%] start-1/2 w-px bg-gradient-to-b from-transparent via-primary/30 to-transparent" />
      <motion.span
        className="absolute start-[12%] top-[36%] h-2 w-2 rounded-full bg-gold shadow-[0_0_10px_rgba(242,193,78,0.9)]"
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ duration: 2.4, repeat: Infinity }}
      />
      <motion.span
        className="absolute end-[10%] top-[56%] h-2 w-2 rounded-full bg-primary shadow-[0_0_10px_rgba(56,182,240,0.9)]"
        animate={{ opacity: [1, 0.3, 1] }}
        transition={{ duration: 2.4, repeat: Infinity }}
      />

      {/* Photo */}
      <div className="absolute inset-[13%] overflow-hidden rounded-full border-2 border-white/10 bg-dark-card shadow-2xl shadow-black/60">
        <AnimatePresence mode="popLayout">
          {photo && (
            <motion.img
              key={photo.id}
              src={photo.image}
              alt={`${personalInfo.name} — ${pick(lang, persona.label, persona.labelAr)}`}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 h-full w-full object-cover object-top"
              onError={() => setFailed((f) => ({ ...f, [photo.id]: true }))}
            />
          )}
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-dark/70 via-transparent to-transparent" />
      </div>

      {/* Role badge */}
      <div className="absolute inset-x-0 bottom-[2%] flex justify-center">
        <AnimatePresence mode="wait">
          <motion.span
            key={persona.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="rounded-full border border-gold/70 bg-dark/85 px-5 py-2 text-sm font-bold text-gold shadow-lg shadow-black/50 backdrop-blur"
          >
            {pick(lang, persona.label, persona.labelAr)}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
};

const Hero = () => {
  const { t, lang } = useLang();
  const { openCv } = useUi();
  const name = pick(lang, personalInfo.name, personalInfoAr.name);

  const socials = [
    { href: personalInfo.linkedin, label: 'LinkedIn', Icon: Linkedin },
    { href: personalInfo.github, label: 'GitHub', Icon: Github },
    { href: `https://wa.me/${personalInfo.whatsapp}`, label: 'WhatsApp', Icon: WhatsappIcon },
    { href: `mailto:${personalInfo.email}`, label: 'Email', Icon: Mail },
  ];

  const fade = (delay) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay },
  });

  return (
    <section id="hero" className="relative flex min-h-screen items-center overflow-hidden px-4 pb-24 pt-32 sm:px-8 lg:pt-24">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
        <div className="absolute -top-40 start-[-10%] h-[40rem] w-[40rem] rounded-full bg-brand/30 blur-[140px]" />
        <div className="absolute bottom-[-10rem] end-[-5%] h-[36rem] w-[36rem] rounded-full bg-gold/15 blur-[140px]" />
        <p
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 whitespace-nowrap text-center font-display text-[18vw] font-black uppercase leading-none tracking-tight text-white/[0.025]"
          dir="ltr"
          aria-hidden="true"
        >
          {personalInfo.name}
        </p>
      </div>

      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <motion.span
            {...fade(0)}
            className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-slate-200"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
            </span>
            {t('heroBadge')}
          </motion.span>

          <motion.h1 {...fade(0.1)} className="mt-6 font-display text-5xl font-black tracking-tight text-white sm:text-7xl">
            {name}
          </motion.h1>
          <motion.p {...fade(0.2)} className="mt-3 font-display text-xl font-bold text-primary sm:text-2xl">
            {pick(lang, personalInfo.title, personalInfoAr.title)}
          </motion.p>
          <motion.p {...fade(0.3)} className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
            {pick(lang, personalInfo.shortIntro, personalInfoAr.shortIntro)}
          </motion.p>

          {/* Stats */}
          <motion.dl {...fade(0.4)} className="mt-8 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.id} className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-4 text-center">
                <dd className="font-display text-2xl font-extrabold text-gold sm:text-3xl">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
                <dt className="mt-1 text-xs font-medium text-slate-400">{t(s.labelKey)}</dt>
              </div>
            ))}
          </motion.dl>

          {/* Actions */}
          <motion.div {...fade(0.5)} className="mt-8 flex max-w-md flex-col gap-3">
            <a href="#experience" className="btn-primary" {...btnSoundProps()}>
              {t('heroExplore')}
              <ArrowDown size={18} />
            </a>
            <button type="button" onClick={openCv} className="btn-ghost" {...btnSoundProps()}>
              <FileText size={18} />
              {t('heroCv')}
            </button>
          </motion.div>

          <motion.div {...fade(0.6)} className="mt-6 flex gap-2">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition hover:-translate-y-0.5 hover:border-gold/60 hover:text-gold"
                {...externalLinkSoundProps()}
              >
                <Icon size={19} />
              </a>
            ))}
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.2 }}>
          <PersonaPortrait lang={lang} />
        </motion.div>
      </div>

      <a
        href="#experience"
        className="absolute bottom-6 start-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs font-medium text-slate-400 hover:text-gold rtl:translate-x-1/2"
        {...btnSoundProps()}
      >
        {t('heroScroll')}
        <span className="flex h-9 w-6 justify-center rounded-full border-2 border-slate-500 pt-1.5">
          <motion.span
            className="h-2 w-1 rounded-full bg-gold"
            animate={{ y: [0, 10, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        </span>
      </a>
    </section>
  );
};

export default Hero;
