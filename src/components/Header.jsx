import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, Moon, Sun, X, Languages } from 'lucide-react';
import { useLang } from '../i18n';
import { btnSoundProps } from '../uiSounds';
import MusicToggle from './MusicToggle';

export const NAV_ITEMS = [
  { id: 'hero', key: 'navHome' },
  { id: 'experience', key: 'navExperience' },
  { id: 'projects', key: 'navWorks' },
  { id: 'recommendations', key: 'navRecommendations' },
  { id: 'contact', key: 'navContact' },
];

function useActiveSection(enabled) {
  const [active, setActive] = useState('hero');
  useEffect(() => {
    if (!enabled) return undefined;
    const sections = NAV_ITEMS.map(({ id }) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id));
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [enabled]);
  return active;
}

const Logo = () => (
  <span className="flex items-center gap-2.5">
    <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary font-display text-lg font-bold text-slate-950 shadow-lg shadow-primary/30">
      MA
    </span>
    <span className="hidden sm:flex flex-col leading-tight">
      <span className="font-display text-base font-bold text-slate-900 dark:text-white">Mohamed Alaa</span>
      <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
        Unity · XR · Games
      </span>
    </span>
  </span>
);

const Header = ({ darkMode, onToggleTheme }) => {
  const { t, toggleLang } = useLang();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const active = useActiveSection(isHome);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  const goTo = (e, id) => {
    setOpen(false);
    if (isHome) return; // plain anchor scroll
    e.preventDefault();
    navigate('/', { state: { scrollTo: id } });
  };

  const linkClass = (id) =>
    `relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isHome && active === id
        ? 'text-slate-900 dark:text-white'
        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 dark:bg-dark/75 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10 shadow-sm'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <motion.div
        className="absolute inset-x-0 bottom-0 h-0.5 origin-[0%] bg-gradient-to-r from-primary to-secondary rtl:origin-[100%]"
        style={{ scaleX: progress }}
      />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" state={{ scrollTo: 'hero' }} aria-label="Mohamed Alaa, home" {...btnSoundProps()}>
          <Logo />
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          {NAV_ITEMS.map(({ id, key }) => (
            <a key={id} href={`#${id}`} onClick={(e) => goTo(e, id)} className={linkClass(id)} {...btnSoundProps()}>
              {isHome && active === id && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 -z-10 rounded-lg bg-slate-200/70 dark:bg-white/10"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              {t(key)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/15 px-3 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors hover:border-primary hover:text-primary"
            aria-label={t('langSwitchLabel')}
            {...btnSoundProps()}
          >
            <Languages size={16} />
            {t('langSwitch')}
          </button>
          <MusicToggle />
          <button type="button" onClick={onToggleTheme} className="icon-btn" aria-label={t('themeToggle')} {...btnSoundProps()}>
            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="icon-btn lg:hidden"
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
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-200 dark:border-white/10 bg-white/95 dark:bg-dark/95 backdrop-blur-xl lg:hidden"
            aria-label="Mobile"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              {NAV_ITEMS.map(({ id, key }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => goTo(e, id)}
                  className="rounded-lg px-4 py-3 font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
                  {...btnSoundProps()}
                >
                  {t(key)}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
