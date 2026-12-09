import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import {
  ChevronDown,
  Code2,
  FileText,
  Gamepad2,
  Github,
  Glasses,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Network,
  Sparkles,
  Users,
} from 'lucide-react';
import { personalInfo, personas, stats } from '../data';
import { personalInfoAr } from '../data.ar';
import { pick, useLang } from '../i18n';
import { useUi } from '../ui';
import { btnSoundProps, externalLinkSoundProps, projectCardSoundProps } from '../uiSounds';
import WhatsappIcon from './ui/WhatsappIcon';

const PERSONA_ICONS = {
  users: Users,
  code: Code2,
  glasses: Glasses,
  gamepad: Gamepad2,
  network: Network,
  graduation: GraduationCap,
  sparkles: Sparkles,
};

const PERSONA_TINTS = [
  'from-sky-500/40 to-indigo-600/40',
  'from-violet-500/40 to-fuchsia-600/40',
  'from-cyan-500/40 to-sky-700/40',
  'from-amber-500/40 to-rose-600/40',
  'from-emerald-500/40 to-teal-700/40',
  'from-indigo-500/40 to-violet-700/40',
  'from-pink-500/40 to-purple-700/40',
];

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
      {display}
      {suffix}
    </span>
  );
};

const PersonaCard = ({ persona, index, lang }) => {
  const [broken, setBroken] = useState(false);
  const Icon = PERSONA_ICONS[persona.icon] ?? Sparkles;
  const hasImage = persona.image && !broken;

  return (
    <motion.figure
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.5 + index * 0.08 }}
      className="group relative h-64 min-w-[9.5rem] shrink-0 snap-center overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-900 transition-[flex-grow] duration-500 ease-out sm:h-80 md:min-w-0 md:flex-1 md:hover:flex-[2.4]"
      {...projectCardSoundProps()}
    >
      {hasImage ? (
        <img
          src={persona.image}
          alt={`${personalInfo.name} — ${persona.label}`}
          className="absolute inset-0 h-full w-full object-cover object-top grayscale-[35%] transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
          onError={() => setBroken(true)}
          loading="lazy"
        />
      ) : (
        <div className={`absolute inset-0 flex items-center justify-center bg-gradient-to-br ${PERSONA_TINTS[index % PERSONA_TINTS.length]}`}>
          <div className="absolute inset-0 bg-grid opacity-40" />
          <Icon
            size={64}
            strokeWidth={1.3}
            className="relative text-white/80 transition duration-500 group-hover:scale-110 group-hover:text-white"
          />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
      <figcaption className="absolute inset-x-0 bottom-0 p-4">
        <span className="flex items-center gap-2 text-sm font-semibold text-white">
          <Icon size={15} className="text-primary" />
          {pick(lang, persona.label, persona.labelAr)}
        </span>
      </figcaption>
    </motion.figure>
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

  return (
    <section id="hero" className="relative flex min-h-screen flex-col justify-center overflow-hidden px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="absolute -top-40 start-1/4 h-[32rem] w-[32rem] rounded-full bg-primary/25 blur-[120px] animate-float" />
        <div className="absolute top-1/3 -end-20 h-[28rem] w-[28rem] rounded-full bg-secondary/25 blur-[120px] animate-float [animation-delay:-3s]" />
        <div className="absolute bottom-0 start-0 h-72 w-72 rounded-full bg-accent/10 blur-[100px]" />
      </div>

      <div className="mx-auto w-full max-w-6xl">
        <div className="mx-auto max-w-4xl text-center">
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-300"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {t('heroAvailable')}
          </motion.span>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-8 text-lg text-slate-600 dark:text-slate-400"
          >
            {t('heroHello')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.6 }}
            className="mt-2 font-display text-5xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-7xl"
          >
            {name}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mt-4 font-display text-2xl font-semibold sm:text-3xl"
          >
            <span className="text-gradient animate-shine">{pick(lang, personalInfo.title, personalInfoAr.title)}</span>
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300"
          >
            {pick(lang, personalInfo.shortIntro, personalInfoAr.shortIntro)}
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-3 inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400"
          >
            <MapPin size={14} />
            {pick(lang, personalInfo.location, personalInfoAr.location)}
          </motion.p>

          {/* Stats */}
          <motion.dl
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4"
          >
            {stats.map((s) => (
              <div key={s.id} className="glass rounded-2xl px-4 py-5">
                <dd className="font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
                <dt className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t(s.labelKey)}
                </dt>
              </div>
            ))}
          </motion.dl>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3"
          >
            <a href="#experience" className="btn-primary" {...btnSoundProps()}>
              {t('heroExplore')}
            </a>
            <button type="button" onClick={openCv} className="btn-ghost" {...btnSoundProps()}>
              <FileText size={18} />
              {t('heroCv')}
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            className="mt-6 flex justify-center gap-2"
          >
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-11 w-11 items-center justify-center rounded-full glass text-slate-600 dark:text-slate-300 transition hover:-translate-y-0.5 hover:text-primary"
                {...externalLinkSoundProps()}
              >
                <Icon size={19} />
              </a>
            ))}
          </motion.div>
        </div>

        {/* Persona row */}
        <div className="no-scrollbar -mx-4 mt-14 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 md:mx-0 md:overflow-visible md:px-0">
          {personas.map((persona, i) => (
            <PersonaCard key={persona.id} persona={persona} index={i} lang={lang} />
          ))}
        </div>

        <a
          href="#experience"
          className="mx-auto mt-10 flex w-fit flex-col items-center gap-1 text-xs font-medium uppercase tracking-widest text-slate-500 hover:text-primary"
          {...btnSoundProps()}
        >
          {t('heroScroll')}
          <ChevronDown size={18} className="animate-bounce" />
        </a>
      </div>
    </section>
  );
};

export default Hero;
