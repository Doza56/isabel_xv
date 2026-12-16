import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Camera, Heart, Sparkles } from 'lucide-react';
import { OrnamentalDivider } from '@/components/common/FloralDecorations';
import { useEventSettings } from '@/hooks/useEventSettings';
import { calculateCountdown, type CountdownState } from '@/utils/countdown';

function TimeBox({ value, label }: { value: number; label: string }) {
  const formatted = String(value).padStart(2, '0');

  return (
    <div className="flex flex-col items-center rounded-2xl border border-[#EAD1DC] bg-white/95 px-3 py-4 shadow-md sm:px-6 sm:py-6">
      <div className="relative h-11 overflow-hidden sm:h-14">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="block font-serif-elegant text-4xl font-bold tabular-nums text-[#C2185B] sm:text-5xl"
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#49333D]/75 sm:text-xs">
        {label}
      </span>
    </div>
  );
}

export function CountdownSection() {
  const { settings } = useEventSettings();
  const [countdown, setCountdown] = useState<CountdownState>(() =>
    calculateCountdown(settings.eventDateISO, settings.eventTime24, new Date(), settings.timezone)
  );

  useEffect(() => {
    const update = () => {
      setCountdown(
        calculateCountdown(
          settings.eventDateISO,
          settings.eventTime24,
          new Date(),
          settings.timezone
        )
      );
    };
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [settings.eventDateISO, settings.eventTime24, settings.timezone]);

  return (
    <section
      id="cuenta-regresiva"
      className="bg-gradient-to-b from-white via-[#FCE4EC]/55 to-white px-4 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C2185B]">
          Falta muy poco
        </p>
        <h2 className="font-serif-elegant mt-2 text-3xl font-semibold text-[#49333D] sm:text-4xl">
          Cuenta regresiva para el gran día
        </h2>
        <OrnamentalDivider className="my-5" />

        {countdown.phase === 'upcoming' && (
          <>
            <div className="mt-6 grid grid-cols-4 gap-2.5 sm:gap-5">
              <TimeBox value={countdown.days} label="Días" />
              <TimeBox value={countdown.hours} label="Horas" />
              <TimeBox value={countdown.minutes} label="Minutos" />
              <TimeBox value={countdown.seconds} label="Segundos" />
            </div>
            <p className="mt-5 text-xs text-[#49333D]/70">
              Horario oficial: {settings.eventDateDisplay} · {settings.eventTimeDisplay} (Hora de Perú)
            </p>
          </>
        )}

        {countdown.phase === 'today' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-6 rounded-3xl border-2 border-[#D8B77A] bg-white p-8 shadow-xl"
          >
            <Sparkles className="mx-auto h-8 w-8 text-[#C2185B]" />
            <p className="font-serif-elegant mt-3 text-2xl font-bold tracking-wide text-[#C2185B] sm:text-3xl">
              ¡HOY CELEBRAMOS LOS XV AÑOS DE ISABEL!
            </p>
            <p className="mt-2 text-sm text-[#49333D]/80">
              Te esperamos en {settings.venueName} desde las {settings.eventTimeDisplay}.
            </p>
            <Link
              to="/subir"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#C2185B] px-6 py-3 text-sm font-semibold text-white transition hover:brightness-105"
            >
              <Camera className="h-4 w-4" />
              Compartir mis fotos de hoy
            </Link>
          </motion.div>
        )}

        {countdown.phase === 'finished' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 rounded-3xl border border-[#EAD1DC] bg-white p-8 shadow-lg"
          >
            <Heart className="mx-auto h-8 w-8 fill-[#EC78A9] text-[#C2185B]" />
            <p className="font-serif-elegant mt-3 text-2xl font-semibold text-[#49333D] sm:text-3xl">
              ¡Gracias por haber sido parte de esta noche inolvidable!
            </p>
            <p className="mt-2 text-sm text-[#49333D]/80">
              Revive los mejores momentos y comparte tus fotografías en el álbum colaborativo de{' '}
              {settings.birthdayName}.
            </p>
            <Link
              to="/album"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-105"
            >
              <Camera className="h-4 w-4" />
              Ver álbum de recuerdos
            </Link>
          </motion.div>
        )}
      </div>
    </section>
  );
}
