import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useEventSettings } from '@/hooks/useEventSettings';

interface MusicPlayerContextValue {
  isPlaying: boolean;
  volume: number;
  hasAudioSource: boolean;
  audioError: string | null;
  title: string;
  play: () => Promise<void>;
  pause: () => void;
  toggle: () => Promise<void>;
  setVolume: (vol: number) => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextValue>({
  isPlaying: false,
  volume: 0.55,
  hasAudioSource: false,
  audioError: null,
  title: 'A Thousand Years',
  play: async () => {},
  pause: () => {},
  toggle: async () => {},
  setVolume: () => {},
});

export function MusicPlayerProvider({ children }: { children: ReactNode }) {
  const { settings } = useEventSettings();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.55);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [localFallbackUrl, setLocalFallbackUrl] = useState('');

  const configuredUrl = settings.musicSettings.audioUrl?.trim() || '';

  useEffect(() => {
    if (configuredUrl) {
      setLocalFallbackUrl('');
      return;
    }

    let active = true;
    const candidates = [
      '/music/a-thousand-years.mp3',
      '/music/vals-isabel.mp3',
      '/music/vals-isabel.m4a',
    ];
    (async () => {
      for (const candidate of candidates) {
        try {
          const res = await fetch(candidate, { method: 'HEAD' });
          const contentType = res.headers.get('content-type') || '';
          if (res.ok && contentType.startsWith('audio/')) {
            if (active) setLocalFallbackUrl(candidate);
            return;
          }
        } catch {
          // Continuar si no existe archivo local
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [configuredUrl]);

  const audioUrl = configuredUrl || localFallbackUrl;
  const hasAudioSource = Boolean(settings.musicSettings.enabled && audioUrl);

  // Inicializar elemento de audio, loop infinito y sincronización de estado
  useEffect(() => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.loop = true;
      audio.preload = 'auto';
      audioRef.current = audio;
    }

    const audio = audioRef.current;
    audio.loop = true;
    audio.volume = volume;

    const handlePlaying = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      // Respaldo adicional por si algún navegador móvil ignora audio.loop
      audio.currentTime = 0;
      if (!userPausedRef.current) {
        void audio.play().catch(() => {});
      }
    };

    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [volume]);

  // Cargar fuente de audio y reproducir automáticamente al abrir el enlace
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!hasAudioSource || !audioUrl) {
      audio.pause();
      audio.removeAttribute('src');
      setIsPlaying(false);
      return;
    }

    const resolvedSrc = new URL(audioUrl, window.location.origin).href;
    if (audio.src !== resolvedSrc) {
      audio.src = audioUrl;
      setAudioError(null);
    }

    const isAdminRoute = window.location.pathname.startsWith('/admin');
    if (isAdminRoute || userPausedRef.current) {
      return;
    }

    let cleanedUp = false;

    const detachUnlockListeners = () => {
      window.removeEventListener('pointerdown', handleFirstInteraction, true);
      window.removeEventListener('touchstart', handleFirstInteraction, true);
      window.removeEventListener('click', handleFirstInteraction, true);
      window.removeEventListener('keydown', handleFirstInteraction, true);
    };

    const tryAutoplay = async () => {
      if (cleanedUp || userPausedRef.current || !audioRef.current) return;
      try {
        audioRef.current.volume = volume;
        await audioRef.current.play();
        if (!cleanedUp) {
          setIsPlaying(true);
          setAudioError(null);
          detachUnlockListeners();
        }
      } catch {
        // Algunos navegadores bloquean el autoplay hasta el primer toque/clic del visitante
        if (!cleanedUp) {
          setIsPlaying(false);
        }
      }
    };

    function handleFirstInteraction() {
      if (!userPausedRef.current) {
        void tryAutoplay();
      }
    }

    window.addEventListener('pointerdown', handleFirstInteraction, {
      capture: true,
      passive: true,
    });
    window.addEventListener('touchstart', handleFirstInteraction, {
      capture: true,
      passive: true,
    });
    window.addEventListener('click', handleFirstInteraction, {
      capture: true,
      passive: true,
    });
    window.addEventListener('keydown', handleFirstInteraction, {
      capture: true,
      passive: true,
    });

    void tryAutoplay();

    return () => {
      cleanedUp = true;
      detachUnlockListeners();
    };
  }, [audioUrl, hasAudioSource, volume]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const play = useCallback(async () => {
    if (!hasAudioSource || !audioRef.current) {
      setAudioError(
        'Aún no se ha cargado un archivo de audio autorizado desde el panel administrativo.'
      );
      return;
    }

    try {
      userPausedRef.current = false;
      setAudioError(null);
      audioRef.current.volume = volume;
      await audioRef.current.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      setAudioError(
        'Toca el botón de música para activar el sonido en tu navegador.'
      );
    }
  }, [hasAudioSource, volume]);

  const pause = useCallback(() => {
    userPausedRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  }, []);

  const toggle = useCallback(async () => {
    if (isPlaying) {
      pause();
    } else {
      await play();
    }
  }, [isPlaying, pause, play]);

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolumeState(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  return (
    <MusicPlayerContext.Provider
      value={{
        isPlaying,
        volume,
        hasAudioSource,
        audioError,
        title: settings.musicSettings.title || 'A Thousand Years',
        play,
        pause,
        toggle,
        setVolume,
      }}
    >
      {children}
    </MusicPlayerContext.Provider>
  );
}

export function useMusicPlayer(): MusicPlayerContextValue {
  return useContext(MusicPlayerContext);
}
