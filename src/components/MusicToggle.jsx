import { useEffect, useRef, useState } from 'react';
import { Music, Music2 } from 'lucide-react';
import { useLang } from '../i18n';
import { btnSoundProps } from '../uiSounds';

// Background music. Put a looping track at public/music/background.mp3;
// the button stays hidden until that file exists.
const TRACK = `${import.meta.env.BASE_URL}music/background.mp3`;

const MusicToggle = () => {
  const { t } = useLang();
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
      className={`icon-btn relative ${playing ? 'text-primary' : ''}`}
      aria-label={playing ? t('musicOff') : t('musicOn')}
      aria-pressed={playing}
      {...btnSoundProps()}
    >
      {playing ? <Music2 size={19} className="animate-pulse" /> : <Music size={19} />}
      {playing && <span className="absolute top-2 end-2 h-1.5 w-1.5 rounded-full bg-primary" />}
    </button>
  );
};

export default MusicToggle;
