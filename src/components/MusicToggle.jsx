import { useEffect, useRef, useState } from 'react';
import { Music } from 'lucide-react';
import { useLang } from '../i18n';
import { btnSoundProps } from '../uiSounds';

// Background music. Put a looping track at public/music/background.mp3;
// the button stays hidden until that file exists.
const TRACK = `${import.meta.env.BASE_URL}music/background.mp3`;

const MusicToggle = ({ className = '' }) => {
  const { t, isAr } = useLang();
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    fetch(TRACK, { method: 'HEAD' })
      .then((res) => {
        const type = res.headers.get('content-type') || '';
        if (!cancelled && res.ok && type.startsWith('audio')) setAvailable(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      audioRef.current?.pause();
    };
  }, []);

  const toggle = () => {
    if (!audioRef.current) {
      const audio = new Audio(TRACK);
      audio.loop = true;
      audio.volume = 0.25;
      audioRef.current = audio;
    }
    const audio = audioRef.current;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  if (!available) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-bold transition ${
        playing
          ? 'border-gold bg-gold text-slate-950 shadow-[0_0_18px_rgba(242,193,78,0.45)]'
          : 'border-gold/70 text-gold hover:bg-gold/10'
      } ${className}`}
      aria-label={playing ? t('musicOff') : t('musicOn')}
      aria-pressed={playing}
      {...btnSoundProps()}
    >
      <Music size={16} className={playing ? 'animate-pulse' : ''} />
      {isAr ? 'موسيقى' : 'Music'}
    </button>
  );
};

export default MusicToggle;
