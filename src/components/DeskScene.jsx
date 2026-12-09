import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { deskScene, personalInfo } from '../data';
import { pick, useLang } from '../i18n';
import { useUi } from '../ui';
import { playCardClick, playCardHover } from '../uiSounds';

const TILT_DEG = 6;

// Soft-edged box mask, so a zoomed crop blends into the picture around it.
const FADE = 'linear-gradient(to right, transparent, #000 14%, #000 86%, transparent), linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent)';
const SOFT_MASK = {
  WebkitMaskImage: FADE,
  WebkitMaskComposite: 'source-in',
  maskImage: FADE,
  maskComposite: 'intersect',
};

const Hotspot = ({ spot, onActivate, onHover, lang, hinted }) => {
  const label = pick(lang, spot.label, spot.labelAr);
  // Background crop of the same picture, sized and placed to show only this box.
  const crop = {
    backgroundImage: `url(${deskScene.image})`,
    backgroundSize: `${(100 / spot.w) * 100}% ${(100 / spot.h) * 100}%`,
    backgroundPosition: `${(spot.x / (100 - spot.w)) * 100}% ${(spot.y / (100 - spot.h)) * 100}%`,
    ...SOFT_MASK,
  };

  return (
    <button
      type="button"
      onClick={() => onActivate(spot.action)}
      onMouseEnter={() => {
        playCardHover();
        onHover(spot.id);
      }}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(spot.id)}
      onBlur={() => onHover(null)}
      onMouseDown={(e) => e.button === 0 && playCardClick()}
      aria-label={label}
      className="group absolute z-10 rounded-3xl focus:outline-none hover:z-20 focus-visible:z-20"
      style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.w}%`, height: `${spot.h}%` }}
    >
      {/* Lifted, glowing copy of the item */}
      <span
        className="pointer-events-none absolute inset-0 opacity-0 transition duration-300 ease-out group-hover:-translate-y-[5%] group-hover:scale-[1.16] group-hover:opacity-100 group-focus-visible:-translate-y-[5%] group-focus-visible:scale-[1.16] group-focus-visible:opacity-100"
        style={{ ...crop, filter: 'drop-shadow(0 0 10px rgba(242,193,78,0.9)) drop-shadow(0 0 24px rgba(242,193,78,0.45)) brightness(1.15)' }}
      />
      {/* Hint dot */}
      <span
        className={`pointer-events-none absolute end-[12%] top-[12%] flex h-3 w-3 transition-opacity duration-300 group-hover:opacity-0 ${
          hinted ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-70" />
        <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-dark bg-gold" />
      </span>
      {/* Label */}
      <span
        className={`pointer-events-none absolute left-1/2 z-30 -translate-x-1/2 ${spot.y > 50 ? 'bottom-full mb-1' : 'top-full mt-1'} whitespace-nowrap rounded-full border border-gold/60 bg-dark/95 px-3 py-1 text-xs font-bold text-gold opacity-0 shadow-lg transition duration-200 group-hover:opacity-100 group-focus-visible:opacity-100`}
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
      >
        {label}
      </span>
    </button>
  );
};

/** Interactive hero illustration. Every item on the desk opens a project, a section, the CV or the chat. */
const DeskScene = () => {
  const { lang } = useLang();
  const { openCv } = useUi();
  const navigate = useNavigate();
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [activeSpot, setActiveSpot] = useState(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 110, damping: 18 });
  const my = useSpring(rawY, { stiffness: 110, damping: 18 });
  const rotateY = useTransform(mx, (v) => v * TILT_DEG);
  const rotateX = useTransform(my, (v) => -v * TILT_DEG);

  const onMove = (e) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    rawX.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    rawY.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };

  const activate = (action) => {
    switch (action.type) {
      case 'project':
        navigate(`/project/${action.id}`);
        break;
      case 'section':
        document.getElementById(action.id)?.scrollIntoView({ behavior: 'smooth' });
        break;
      case 'tab':
        window.dispatchEvent(new CustomEvent('showcase:select', { detail: action.id }));
        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
        break;
      case 'cv':
        openCv();
        break;
      case 'chat':
        window.dispatchEvent(new Event('chat:open'));
        break;
      default:
    }
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        rawX.set(0);
        rawY.set(0);
      }}
      className="relative mx-auto w-full max-w-[40rem] select-none [perspective:1200px]"
      dir="ltr"
    >
      <div className="pointer-events-none absolute inset-[10%] rounded-full bg-gradient-to-br from-primary/30 via-transparent to-gold/25 blur-3xl" />
      <motion.div
        className="relative"
        style={{ rotateX, rotateY, aspectRatio: `${deskScene.width} / ${deskScene.height}` }}
        animate={{ y: [0, -8, 0] }}
        transition={{ y: { duration: 6, repeat: Infinity, ease: 'easeInOut' } }}
      >
        <img
          src={deskScene.image}
          alt={`${personalInfo.name} at his desk, surrounded by items from his projects`}
          draggable="false"
          className="absolute inset-0 h-full w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.55)]"
        />
        {/* Spotlight: dim the scene around the hovered item */}
        <div
          className={`pointer-events-none absolute inset-0 z-[5] transition-opacity duration-300 ${activeSpot ? 'opacity-100' : 'opacity-0'}`}
          style={{
            backgroundImage: `url(${deskScene.image})`,
            backgroundSize: '100% 100%',
            filter: 'brightness(0.35) saturate(0.6)',
          }}
        />
        {deskScene.hotspots.map((spot) => (
          <Hotspot key={spot.id} spot={spot} onActivate={activate} onHover={setActiveSpot} lang={lang} hinted={!hovered} />
        ))}
      </motion.div>
    </div>
  );
};

export default DeskScene;
