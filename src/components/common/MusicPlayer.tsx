import { useState } from 'react';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMusicPlayer } from '@/hooks/useMusicPlayer';

export function MusicPlayer() {
  const {
    isPlaying,
    volume,
    hasAudioSource,
    audioError,
    title,
    toggle,
    setVolume,
  } = useMusicPlayer();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="w-64 rounded-2xl border border-[#EAD1DC] bg-white/95 p-3.5 shadow-xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C2185B]">
                  Música del evento
                </p>
                <p className="truncate text-sm font-medium text-[#49333D]">{title}</p>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="rounded-full px-2 py-0.5 text-xs text-[#49333D]/60 hover:bg-[#FCE4EC]"
                aria-label="Minimizar control de volumen"
              >
                Cerrar
              </button>
            </div>

            {hasAudioSource ? (
              <div className="mt-3 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setVolume(volume === 0 ? 0.55 : 0)}
                  className="text-[#49333D]/70 hover:text-[#C2185B]"
                  aria-label={volume === 0 ? 'Activar sonido' : 'Silenciar'}
                >
                  {volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Volumen de la música"
                  className="h-1.5 w-full cursor-pointer accent-[#C2185B]"
                />
              </div>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-[#49333D]/75">
                Sube una pista MP3 autorizada en <span className="font-medium">/admin/configuracion</span> o en{' '}
                <code className="rounded bg-[#FCE4EC] px-1">public/music/</code>.
              </p>
            )}

            {audioError && (
              <p className="mt-2 text-[11px] text-[#C2185B]" role="status">
                {audioError}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-1.5 rounded-full border border-[#EAD1DC] bg-white/95 p-1.5 shadow-lg backdrop-blur-md">
        <button
          type="button"
          onClick={() => void toggle()}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] px-4 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-95"
          aria-label={isPlaying ? 'Pausar música' : 'Reproducir música'}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
          <span className="hidden sm:inline">{isPlaying ? 'Pausar' : 'Música'}</span>
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#49333D] transition hover:bg-[#FCE4EC]"
          aria-label="Opciones de audio"
          aria-expanded={expanded}
        >
          <Music className={`h-4 w-4 ${isPlaying ? 'animate-pulse text-[#C2185B]' : ''}`} />
        </button>
      </div>
    </div>
  );
}

