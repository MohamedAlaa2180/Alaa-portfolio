import { motion } from 'framer-motion';
import { ArrowUpRight, FileText, Github, Linkedin, Mail } from 'lucide-react';
import { personalInfo } from '../data';
import { useLang } from '../i18n';
import { useUi } from '../ui';
import { btnSoundProps, externalLinkSoundProps } from '../uiSounds';
import SectionHeading from './ui/SectionHeading';
import WhatsappIcon from './ui/WhatsappIcon';

const Contact = () => {
  const { t } = useLang();
  const { openCv } = useUi();

  const channels = [
    {
      key: 'contactWhatsapp',
      value: `+${personalInfo.whatsapp}`,
      href: `https://wa.me/${personalInfo.whatsapp}`,
      Icon: WhatsappIcon,
      tint: 'from-emerald-500 to-green-600',
    },
    { key: 'contactEmail', value: personalInfo.email, href: `mailto:${personalInfo.email}`, Icon: Mail, tint: 'from-sky-500 to-blue-600' },
    {
      key: 'contactLinkedin',
      value: personalInfo.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
      href: personalInfo.linkedin,
      Icon: Linkedin,
      tint: 'from-blue-600 to-indigo-700',
    },
    {
      key: 'contactGithub',
      value: personalInfo.github.replace(/^https?:\/\//, ''),
      href: personalInfo.github,
      Icon: Github,
      tint: 'from-slate-600 to-slate-800',
    },
  ];

  return (
    <section id="contact" className="section overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute bottom-0 start-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-primary/15 blur-[140px]" />
      </div>
      <div className="section-inner max-w-5xl">
        <SectionHeading eyebrow={t('navContact')} title={t('contactTitle')} subtitle={t('contactSubtitle')} />

        <div className="grid gap-4 sm:grid-cols-2">
          {channels.map(({ key, value, href, Icon, tint }, i) => (
            <motion.a
              key={key}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.07 }}
              className="group card flex items-center gap-4 p-5 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
              {...externalLinkSoundProps()}
            >
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tint} text-white shadow-lg`}>
                <Icon size={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-slate-500 dark:text-slate-400">{t(key)}</span>
                <span className="block truncate font-semibold text-slate-900 dark:text-white" dir="ltr">
                  {value}
                </span>
              </span>
              <ArrowUpRight size={20} className="text-slate-400 transition group-hover:text-primary rtl:-scale-x-100" />
            </motion.a>
          ))}
        </div>

        <motion.button
          type="button"
          onClick={openCv}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.3 }}
          className="group mt-4 flex w-full items-center gap-4 rounded-2xl bg-gradient-to-r from-primary to-secondary p-5 text-start text-slate-950 shadow-xl shadow-primary/20 transition hover:-translate-y-1"
          {...btnSoundProps()}
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-950/15">
            <FileText size={22} />
          </span>
          <span className="flex-1">
            <span className="block font-display text-lg font-bold">{t('contactCv')}</span>
            <span className="block text-sm opacity-80">{t('contactCvAction')}</span>
          </span>
          <ArrowUpRight size={22} className="transition group-hover:-translate-y-0.5 rtl:-scale-x-100" />
        </motion.button>
      </div>
    </section>
  );
};

export default Contact;
