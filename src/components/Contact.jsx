import { motion } from 'framer-motion';
import { FileText, Github, Linkedin, Mail } from 'lucide-react';
import { personalInfo } from '../data';
import { useLang } from '../i18n';
import { useUi } from '../ui';
import { btnSoundProps, externalLinkSoundProps } from '../uiSounds';
import SectionHeading from './ui/SectionHeading';
import WhatsappIcon from './ui/WhatsappIcon';

const PILL = 'flex h-14 items-center justify-center gap-2.5 rounded-full border px-5 font-bold transition hover:-translate-y-1';

const Contact = () => {
  const { t } = useLang();
  const { openCv } = useUi();

  const links = [
    {
      label: t('contactWhatsapp'),
      href: `https://wa.me/${personalInfo.whatsapp}`,
      Icon: WhatsappIcon,
      cls: 'border-emerald-500/40 bg-emerald-500/[0.07] text-emerald-400 hover:bg-emerald-500/15 hover:shadow-[0_0_24px_rgba(16,185,129,0.25)]',
    },
    {
      label: personalInfo.email,
      href: `mailto:${personalInfo.email}`,
      Icon: Mail,
      cls: 'border-rose-500/40 bg-rose-500/[0.07] text-rose-400 hover:bg-rose-500/15 hover:shadow-[0_0_24px_rgba(244,63,94,0.25)]',
      ltr: true,
    },
    {
      label: t('contactLinkedin'),
      href: personalInfo.linkedin,
      Icon: Linkedin,
      cls: 'border-sky-500/40 bg-sky-500/[0.07] text-sky-400 hover:bg-sky-500/15 hover:shadow-[0_0_24px_rgba(14,165,233,0.25)]',
    },
    {
      label: t('contactGithub'),
      href: personalInfo.github,
      Icon: Github,
      cls: 'border-slate-400/40 bg-slate-400/[0.07] text-slate-200 hover:bg-slate-400/15',
    },
  ];

  return (
    <section id="contact" className="section overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute bottom-0 start-1/4 h-80 w-[36rem] rounded-full bg-gold/10 blur-[140px]" />
      </div>
      <div className="section-inner">
        <SectionHeading title={t('contactTitle')} subtitle={t('contactSubtitle')} />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1.7fr_1fr_1fr_1.1fr]"
        >
          {links.map(({ label, href, Icon, cls, ltr }) => (
            <a
              key={href}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className={`${PILL} ${cls} min-w-0`}
              {...externalLinkSoundProps()}
            >
              <Icon size={19} />
              <span className="truncate" dir={ltr ? 'ltr' : undefined}>
                {label}
              </span>
            </a>
          ))}
          <button
            type="button"
            onClick={openCv}
            className={`${PILL} border-gold/60 bg-gold/[0.07] text-gold hover:bg-gold/15 hover:shadow-[0_0_24px_rgba(242,193,78,0.25)] sm:col-span-2 lg:col-span-1`}
            {...btnSoundProps()}
          >
            <FileText size={19} />
            {t('contactCv')}
          </button>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
