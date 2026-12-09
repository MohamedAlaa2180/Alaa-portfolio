import { motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { btnSoundProps } from '../../uiSounds';

/** Section title: first word in white, the rest in gold, with an optional "back" pill above. */
const SectionHeading = ({ title, subtitle, back }) => {
  const [first, ...rest] = title.split(' ');
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6 }}
      className="mb-14 text-center"
    >
      {back && (
        <a
          href={back.href}
          className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-sm font-medium text-slate-300 transition hover:border-gold/60 hover:text-gold"
          {...btnSoundProps()}
        >
          <ArrowUp size={14} />
          {back.label}
        </a>
      )}
      <h2 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
        {rest.length ? (
          <>
            {first} <span className="text-gold-gradient">{rest.join(' ')}</span>
          </>
        ) : (
          <span className="text-gold-gradient">{first}</span>
        )}
      </h2>
      {subtitle && <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-400">{subtitle}</p>}
    </motion.div>
  );
};

export default SectionHeading;
