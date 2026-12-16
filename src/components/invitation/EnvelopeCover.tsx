import { useState } from 'react';
import { motion } from 'motion/react';
import { MailOpen, Music, Sparkles } from 'lucide-react';
import {
  ButterflyAccent,
  ElegantCrownIcon,
  OrnamentalDivider,
  WatercolorRoseCluster,
} from '@/components/common/FloralDecorations';
import { useEventSettings } from '@/hooks/useEventSettings';
import { useMusicPlayer } from '@/hooks/useMusicPlayer';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

interface EnvelopeCoverProps {
  onOpen: () => void;
}

export function EnvelopeCover({ onOpen }: EnvelopeCoverProps) {
  const { settings } = useEventSettings();
  const { hasAudioSource, play } = useMusicPlayer();
  const reduced = useReducedMotionSafe();
  const [opening, setOpening] = useState(false);
  const [enableMusic, setEnableMusic] = useState(true);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);

    if (enableMusic && hasAudioSource) {
      void play();
    }

    const delayMs = reduced ? 120 : 880;
    window.setTimeout(() => {
      onOpen();
    }, delayMs);
  };

  return (
    <section
      aria-label="Portada de la invitación"
      className="watercolor-backdrop relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12"
    >
      {/* Decoraciones florales de esquina */}
      <WatercolorRoseCluster className="pointer-events-none absolute -top-10 -left-10 h-52 w-52 opacity-75 sm:h-68 sm:w-68" />
      <WatercolorRoseCluster
        flip
        className="pointer-events-none absolute -bottom-10 -right-10 h-52 w-52 opacity-75 sm:h-68 sm:w-68"
      />
      <ButterflyAccent className="pointer-events-none absolute top-16 right-8 h-10 w-10 sm:right-20 sm:h-12 sm:w-12" />
      <ButterflyAccent className="pointer-events-none absolute bottom-20 left-8 h-9 w-9 sm:left-24" />

      <motion.div
        initial={reduced ? undefined : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 flex w-full max-w-md flex-col items-center text-center"
      >
        <ElegantCrownIcon className="mb-2 h-11 w-14" />

        <p className="font-serif-elegant text-sm uppercase tracking-[0.3em] text-[#C2185B] sm:text-base">
          {settings.celebrationTitle}
        </p>

        <h1 className="font-script mt-1 text-6xl text-[#49333D] sm:text-7xl">
          {settings.birthdayName}
        </h1>

        <OrnamentalDivider className="my-4" />

        {/* Sobre animado */}
        <div
          className="relative mt-2 w-full max-w-[340px] cursor-pointer select-none"
          onClick={handleOpen}
          role="presentation"
        >
          {/* Tarjeta interior que se eleva al abrir */}
          <motion.div
            animate={
              opening
                ? { y: -46, opacity: 1, scale: 1.02 }
                : { y: 0, opacity: 0.95, scale: 0.96 }
            }
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="mx-auto mb-[-120px] w-[88%] rounded-2xl border border-[#D8B77A]/60 bg-white px-5 py-6 shadow-md"
          >
            <p className="font-serif-elegant text-xs uppercase tracking-[0.22em] text-[#D8B77A]">
              Invitación Especial
            </p>
            <p className="font-script mt-1 text-3xl text-[#C2185B]">
              {settings.birthdayName}
            </p>
            <p className="mt-1 text-xs text-[#49333D]/75">{settings.eventDateDisplay}</p>
          </motion.div>

          {/* Cuerpo del sobre */}
          <div className="relative h-52 w-full overflow-hidden rounded-2xl border border-[#EAD1DC] bg-gradient-to-b from-[#FCE4EC] to-[#F8BBD0]/90 shadow-xl">
            {/* Solapa superior */}
            <motion.div
              style={{ transformOrigin: 'top center' }}
              animate={opening ? { rotateX: 165, opacity: 0.4 } : { rotateX: 0, opacity: 1 }}
              transition={{ duration: 0.55, ease: 'easeInOut' }}
              className="absolute inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-[#FFF5F8] to-[#FCE4EC] shadow-sm"
              aria-hidden="true"
            >
              <svg viewBox="0 0 340 112" className="h-full w-full" preserveAspectRatio="none">
                <polygon
                  points="0,0 340,0 170,110"
                  fill="#FFF8FA"
                  stroke="#EAD1DC"
                  strokeWidth="1.5"
                />
              </svg>
            </motion.div>

            {/* Pliegues inferiores del sobre */}
            <svg
              viewBox="0 0 340 208"
              className="absolute inset-0 z-10 h-full w-full"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polygon points="0,208 170,96 340,208" fill="#FCE4EC" stroke="#EAD1DC" strokeWidth="1.2" />
              <polygon points="0,0 170,104 0,208" fill="#F8BBD0" fillOpacity="0.45" />
              <polygon points="340,0 170,104 340,208" fill="#F8BBD0" fillOpacity="0.45" />
            </svg>

            {/* Sello floral/corona */}
            <motion.div
              animate={opening ? { scale: 0.6, opacity: 0 } : { scale: 1, opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="absolute left-1/2 top-[48%] z-30 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#D8B77A] bg-gradient-to-br from-[#EC78A9] to-[#C2185B] shadow-lg"
            >
              <span className="font-serif-elegant text-lg font-bold tracking-wider text-white">
                XV
              </span>
            </motion.div>
          </div>
        </div>

        {/* Opción de música */}
        {hasAudioSource && (
          <label className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#EAD1DC] bg-white/85 px-4 py-1.5 text-xs text-[#49333D]/85 shadow-xs">
            <input
              type="checkbox"
              checked={enableMusic}
              onChange={(e) => setEnableMusic(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#C2185B]"
            />
            <Music className="h-3.5 w-3.5 text-[#EC78A9]" />
            <span>Reproducir música al abrir</span>
          </label>
        )}

        <motion.button
          type="button"
          onClick={handleOpen}
          whileHover={reduced ? undefined : { scale: 1.03 }}
          whileTap={reduced ? undefined : { scale: 0.97 }}
          className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] px-8 py-3.5 text-sm font-semibold tracking-[0.16em] text-white shadow-lg shadow-[#C2185B]/25 transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2185B]"
        >
          <MailOpen className="h-4 w-4" />
          <span>ABRIR INVITACIÓN</span>
          <Sparkles className="h-4 w-4" />
        </motion.button>

        <p className="mt-3 text-xs text-[#49333D]/65">
          {settings.venueName} · El Tambo, Huancayo
        </p>
      </motion.div>
    </section>
  );
}
