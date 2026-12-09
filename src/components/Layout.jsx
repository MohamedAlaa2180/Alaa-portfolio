import { useCallback, useEffect, useMemo, useState } from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';
import Header from './Header';
import ChatWidget from './ChatWidget';
import CvModal from './CvModal';
import BackToTop from './BackToTop';
import { UiContext } from '../ui';
import { useLang, pick } from '../i18n';
import { personalInfo } from '../data';
import { personalInfoAr } from '../data.ar';
import { externalLinkSoundProps } from '../uiSounds';

const THEME_KEY = 'portfolio-theme';

const Layout = ({ children }) => {
  const { t, lang } = useLang();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem(THEME_KEY) !== 'light');
  const [cvOpen, setCvOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const openCv = useCallback(() => setCvOpen(true), []);
  const closeCv = useCallback(() => setCvOpen(false), []);
  const ui = useMemo(() => ({ openCv }), [openCv]);

  return (
    <UiContext.Provider value={ui}>
      <div className="min-h-screen overflow-x-clip">
        <Header darkMode={darkMode} onToggleTheme={() => setDarkMode((v) => !v)} />

        <main>{children}</main>

        <footer className="relative border-t border-slate-200 dark:border-white/10 bg-white dark:bg-dark-light">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
            <div className="text-center sm:text-start">
              <p className="font-display font-semibold text-slate-900 dark:text-white">
                {pick(lang, personalInfo.name, personalInfoAr.name)}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                &copy; {new Date().getFullYear()} · {t('footerRights')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {[
                { href: personalInfo.linkedin, label: 'LinkedIn', Icon: Linkedin },
                { href: personalInfo.github, label: 'GitHub', Icon: Github },
                { href: `mailto:${personalInfo.email}`, label: 'Email', Icon: Mail },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  className="icon-btn"
                  aria-label={label}
                  {...externalLinkSoundProps()}
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
        </footer>

        <BackToTop />
        <ChatWidget />
        <CvModal open={cvOpen} onClose={closeCv} />
      </div>
    </UiContext.Provider>
  );
};

export default Layout;
