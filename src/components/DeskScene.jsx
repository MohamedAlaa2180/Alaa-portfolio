import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Bot, Box, Bus, Coffee, FileText, Glasses, Layers, Monitor, Recycle, Smartphone } from 'lucide-react';
import { deskScene, personalInfo } from '../data';
import { pick, useLang } from '../i18n';
import { useUi } from '../ui';
import { playCardClick, playCardHover } from '../uiSounds';

const ICONS = {
  monitor: Monitor,
  glasses: Glasses,
  smartphone: Smartphone,
  bus: Bus,
  turtle: Recycle,
  cards: Layers,
  box: Box,
  coffee: Coffee,
  file: FileText,
  bot: Bot,
};

const PARALLAX_PX = 14;

/** Image layer that reports whether its file exists; shows `fallback` until it has loaded. */
const Layer = ({ src, alt, className, fallback }) => {
  const [state, setState] = useState(src ? 'loading' : 'fail');
  return (
    <>
      {src && state !== 'fail' && (
        <img
          src={src}
          alt={alt}
          draggable="false"
          className={`${className} ${state === 'ok' ? '' : 'invisible absolute'}`}
          onLoad={() => setState('ok')}
          onError={() => setState('fail')}
        />
      )}
      {state !== 'ok' && fallback}
    </>
  );
};

const Hotspot = ({ item, mx, my, onActivate, lang }) => {
  const Icon = ICONS[item.icon] ?? Box;
  const label = pick(lang, item.label, item.labelAr);
  const x = useTransform(mx, (v) => v * PARALLAX_PX * item.depth);
  const y = useTransform(my, (v) => v * PARALLAX_PX * item.depth);

  return (
    <motion.button
      type="button"
      onClick={() => onActivate(item.action)}
      onMouseEnter={() => playCardHover()}
      onMouseDown={(e) => e.button === 0 && playCardClick()}
      aria-label={label}
      className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 focus:outline-none"
      style={{ left: `${item.x}%`, top: `${item.y}%`, width: `${item.w}%`, x, y }}
    >
      <motion.span className="block" whileHover={{ y: -6, scale: 1.06 }} transition={{ type: 'spring', stiffness: 400, damping: 18 }}>
        <Layer
          src={`${import.meta.env.BASE_URL}desk/${item.id}.png`}
          alt=""
          className="h-auto w-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)] transition duration-300 group-hover:drop-shadow-[0_0_18px_rgba(242,193,78,0.75)] group-focus-visible:drop-shadow-[0_0_18px_rgba(242,193,78,0.9)]"
          fallback={
            <span className="mx-auto flex aspect-square w-full max-w-[4.25rem] min-w-[2.6rem] items-center justify-center rounded-2xl border border-white/15 bg-[#0d1b2e]/90 text-slate-200 shadow-lg shadow-black/50 backdrop-blur transition duration-300 group-hover:border-gold group-hover:text-gold group-hover:shadow-[0_0_22px_rgba(242,193,78,0.45)] group-focus-visible:border-gold">
              <Icon className="h-1/2 w-1/2" strokeWidth={1.6} />
            </span>
          }
        />
      </motion.span>
      <span className="pointer-events-none absolute start-1/2 top-full z-30 mt-2 -translate-x-1/2 whitespace-nowrap rounded-full border border-gold/60 bg-dark/95 px-3 py-1 text-xs font-bold text-gold opacity-0 shadow-lg transition duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 rtl:translate-x-1/2">
        {label}
      </span>
    </motion.button>
  );
};

/** Interactive hero illustration. Every item on the desk opens a project, a section, the CV or the chat. */
const DeskScene = () => {
  const { lang } = useLang();
  const { openCv } = useUi();
  const navigate = useNavigate();
  const ref = useRef(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 120, damping: 20 });
  const my = useSpring(rawY, { stiffness: 120, damping: 20 });
  const charX = useTransform(mx, (v) => v * PARALLAX_PX * deskScene.character.depth);
  const charY = useTransform(my, (v) => v * PARALLAX_PX * deskScene.character.depth);
  const { character } = deskScene;

  const onMove = (e) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    rawX.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    rawY.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };
  const onLeave = () => {
    rawX.set(0);
    rawY.set(0);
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
      onMouseLeave={onLeave}
      className="relative mx-auto aspect-[4/3] w-full max-w-[34rem] select-none"
    >
      {/* Desk */}
      <motion.div className="absolute inset-0" style={{ x: useTransform(mx, (v) => v * 4), y: useTransform(my, (v) => v * 4) }}>
        <Layer
          src={deskScene.base}
          alt=""
          className="absolute inset-0 h-full w-full object-contain"
          fallback={
            <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
              <div className="absolute inset-[12%] rounded-full bg-gradient-to-br from-primary/25 via-transparent to-gold/25 blur-2xl" />
              {/* Isometric floor tile: squash a rotated square vertically */}
              <div className="absolute inset-0 flex items-center justify-center" style={{ transform: 'translateY(6%) scaleY(0.58)' }}>
                <div className="aspect-square w-[62%] rotate-45 rounded-[2.5rem] border border-gold/30 bg-gradient-to-br from-[#14385a] to-[#08121f] shadow-[0_40px_80px_rgba(0,0,0,0.7)]" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center" style={{ transform: 'translateY(6%) scaleY(0.58)' }}>
                <div className="aspect-square w-[44%] rotate-45 rounded-[1.8rem] border border-dashed border-primary/30" />
              </div>
            </div>
          }
        />
      </motion.div>

      {/* Character */}
      <motion.div
        className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${character.x}%`, top: `${character.y}%`, width: `${character.w}%`, x: charX, y: charY }}
      >
        <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
          <Layer
            src={character.image}
            alt={personalInfo.name}
            className="h-auto w-full drop-shadow-[0_14px_20px_rgba(0,0,0,0.5)]"
            fallback={
              <img
                src={character.fallback}
                alt={personalInfo.name}
                draggable="false"
                className="aspect-square w-full rounded-full border-[3px] border-gold/80 object-cover shadow-[0_0_40px_rgba(242,193,78,0.25)]"
              />
            }
          />
        </motion.div>
      </motion.div>

      {deskScene.items.map((item) => (
        <Hotspot key={item.id} item={item} mx={mx} my={my} onActivate={activate} lang={lang} />
      ))}
    </div>
  );
};

export default DeskScene;
