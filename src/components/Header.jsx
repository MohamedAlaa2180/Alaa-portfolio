import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Globe, Menu, X } from 'lucide-react';
import { useLang } from '../i18n';
import { btnSoundProps } from '../uiSounds';
import MusicToggle from './MusicToggle';

export const NAV_ITEMS = [
  { id: 'hero', key: 'navHome' },
  { id: 'experience', key: 'navExperience' },
  { id: 'projects', key: 'navWorks' },
  { id: 'recommendations', key: 'navRecommendations' },
];

// Sections tracked by the side dots (includes contact).
const SECTION_IDS = ['hero', 'experience', 'projects', 'recommendations', 'contact'];

function useActiveSection(enabled) {
  const [active, setActive] = useState('hero');
  useEffect(() => {
    if (!enabled) return undefined;
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [enabled]);
  return active;
}

// Calligraphic name mark in the brand's gold-to-cyan gradient.
export const Logo = ({ className = '' }) => (
  <span
    className={`block select-none bg-gradient-to-br from-[#ffd76a] via-[#f2c14e] to-[#38b6f0] bg-clip-text font-['Aref_Ruqaa'] leading-none text-transparent drop-shadow-[0_4px_18px_rgba(242,193,78,0.25)] ${className}`}
    dir="rtl"
  >
    علاء
  </span>
);

const LangButton = () => {
  const { t, toggleLang } = useLang();
  return (
    <button
      type="button"
      onClick={toggleLang}
      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-gold/70 px-4 text-sm font-bold text-gold transition hover:bg-gold/10"
      aria-label={t('langSwitchLabel')}
      {...btnSoundProps()}
    >
      <Globe size={16} />
      {t('langSwitch')}
    </button>
  );
};

const SectionDots = ({ active }) => {
  const { t } = useLang();
  const labels = { hero: 'navHome', experience: 'navExperience', projects: 'navWorks', recommendations: 'navRecommendations', contact: 'navContact' };
  return (
    <nav className="fixed end-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex" aria-label="Sections">
      {SECTION_IDS.map((id) => (
        <a
          key={id}
          href={`#${id}`}
          aria-label={t(labels[id])}
          title={t(labels[id])}
          className={`block w-2.5 rounded-full transition-all duration-300 ${
            active === id ? 'h-8 bg-gold shadow-[0_0_12px_rgba(242,193,78,0.6)]' : 'h-2.5 bg-slate-500/70 hover:bg-slate-300'
          }`}
        />
      ))}
    </nav>
  );
};

const Header = () => {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const active = useActiveSection(isHome);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => setOpen(false), [location.pathname]);

  const goTo = (e, id) => {
    setOpen(false);
    if (isHome) return; // plain anchor scroll
    e.preventDefault();
    navigate('/', { state: { scrollTo: id } });
  };

  return (
    <>
      <motion.div
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-[0%] bg-gradient-to-r from-primary to-gold rtl:origin-[100%]"
        style={{ scaleX: progress }}
      />

      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className="relative mx-auto flex max-w-[110rem] items-start justify-between px-4 pt-3 sm:px-8 sm:pt-5">
          <Link
            to="/"
            state={{ scrollTo: 'hero' }}
            aria-label="Mohamed Alaa, home"
            className="pointer-events-auto transition hover:scale-105"
            {...btnSoundProps()}
          >
            <Logo className="text-5xl sm:text-6xl" />
          </Link>

          {/* Desktop pill */}
          <nav
            className="pointer-events-auto absolute start-1/2 top-5 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-dark-light/75 p-1.5 shadow-2xl shadow-black/40 backdrop-blur-xl lg:flex rtl:translate-x-1/2"
            aria-label="Main"
          >
            {NAV_ITEMS.map(({ id, key }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={(e) => goTo(e, id)}
                className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isHome && active === id ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
                {...btnSoundProps()}
              >
                {isHome && active === id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-[#12304a]"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                {t(key)}
              </a>
            ))}
            <span className="mx-1 h-6 w-px bg-white/10" />
            <LangButton />
            <MusicToggle />
          </nav>

          {/* Mobile controls */}
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/10 bg-dark-light/80 p-1.5 backdrop-blur-xl lg:hidden">
            <LangButton />
            <MusicToggle />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-200 hover:bg-white/10"
              aria-label={open ? t('closeMenu') : t('menu')}
              aria-expanded={open}
              {...btnSoundProps()}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="pointer-events-auto mx-4 mt-3 rounded-2xl border border-white/10 bg-dark-light/95 p-2 backdrop-blur-xl lg:hidden"
              aria-label="Mobile"
            >
              {[...NAV_ITEMS, { id: 'contact', key: 'navContact' }].map(({ id, key }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => goTo(e, id)}
                  className={`block rounded-xl px-4 py-3 font-semibold ${
                    isHome && active === id ? 'bg-[#12304a] text-white' : 'text-slate-300 hover:bg-white/5'
                  }`}
                  {...btnSoundProps()}
                >
                  {t(key)}
                </a>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {isHome && <SectionDots active={active} />}
    </>
  );
};

export default Header;
