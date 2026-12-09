import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

// Gold dot with a trailing ring, on devices with a mouse only.
const CustomCursor = () => {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [hidden, setHidden] = useState(true);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 260, damping: 26, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 260, damping: 26, mass: 0.6 });

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduced.matches) return undefined;
    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setHidden(false);
      setHovering(!!e.target.closest?.('a, button, [role="tab"], input, textarea'));
    };
    const leave = () => setHidden(true);
    window.addEventListener('mousemove', move);
    document.addEventListener('mouseleave', leave);
    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', move);
      document.removeEventListener('mouseleave', leave);
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <div className={`pointer-events-none fixed inset-0 z-[200] transition-opacity ${hidden ? 'opacity-0' : 'opacity-100'}`} aria-hidden="true">
      <motion.div
        className="absolute left-0 top-0 rounded-full border border-gold/80"
        style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
        animate={{ width: hovering ? 48 : 34, height: hovering ? 48 : 34, backgroundColor: hovering ? 'rgba(242,193,78,0.12)' : 'rgba(242,193,78,0)' }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_10px_rgba(242,193,78,0.9)]"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
      />
    </div>
  );
};

export default CustomCursor;
