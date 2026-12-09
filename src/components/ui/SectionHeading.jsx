import { motion } from 'framer-motion';

const SectionHeading = ({ eyebrow, title, subtitle }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.6 }}
    className="text-center mb-14"
  >
    {eyebrow && (
      <span className="inline-block mb-4 rounded-full border border-primary/30 bg-primary/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-sky-700 dark:text-primary">
        {eyebrow}
      </span>
    )}
    <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
      {title}
    </h2>
    <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-gradient-to-r from-primary to-secondary" />
    {subtitle && (
      <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-400">{subtitle}</p>
    )}
  </motion.div>
);

export default SectionHeading;
