import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Camera, ExternalLink, Heart, MapPin, Sparkles } from 'lucide-react';
import {
  LuxuryButterfly,
  LuxuryCrownCrest,
  LuxuryFloralDivider,
  LuxuryGalaGownIllustration,
  LuxuryWatercolorBouquet,
} from '@/components/invitation/LuxuryInvitationArtwork';
import { useEventSettings } from '@/hooks/useEventSettings';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

const CARD_PETALS = [
  { id: 1, top: '14%', left: '7%', size: 11, rotate: 24, delay: 0.2 },
  { id: 2, top: '26%', right: '8%', size: 9, rotate: -35, delay: 1.1 },
  { id: 3, bottom: '22%', left: '9%', size: 10, rotate: 42, delay: 1.8 },
  { id: 4, bottom: '15%', right: '11%', size: 12, rotate: -18, delay: 0.8 },
];

function extractDateParts(eventDateISO: string, timeZone: string) {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(eventDateISO)
    ? eventDateISO
    : '2026-12-22';
  const anchor = new Date(`${safeDate}T12:00:00-05:00`);

  const weekday = new Intl.DateTimeFormat('es-PE', {
    timeZone,
    weekday: 'long',
  })
    .format(anchor)
    .toUpperCase();

  const month = new Intl.DateTimeFormat('es-PE', {
    timeZone,
    month: 'long',
  })
    .format(anchor)
    .toUpperCase();

  const [year, , day] = safeDate.split('-');

  return {
    weekday,
    day: String(Number(day)),
    month,
    year,
  };
}

export function MainInvitationSection() {
  const { settings } = useEventSettings();
  const reduced = useReducedMotionSafe();
  const [localReferenceUrl, setLocalReferenceUrl] = useState('');

  useEffect(() => {
    if (settings.referenceInvitationImageUrl?.trim()) {
      setLocalReferenceUrl('');
      return;
    }

    let active = true;
    const candidates = [
      '/images/invitacion-referencia.jpg',
      '/images/invitacion-referencia.png',
      '/images/invitacion-referencia.webp',
    ];
    (async () => {
      for (const candidate of candidates) {
        try {
          const res = await fetch(candidate, { method: 'HEAD' });
          const contentType = res.headers.get('content-type') || '';
          if (res.ok && contentType.startsWith('image/')) {
            if (active) setLocalReferenceUrl(candidate);
            return;
          }
        } catch {
          // Sin imagen local de referencia; usar composición editorial
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [settings.referenceInvitationImageUrl]);

  const referenceImageUrl =
    settings.referenceInvitationImageUrl?.trim() || localReferenceUrl;

  const dateParts = useMemo(
    () => extractDateParts(settings.eventDateISO, settings.timezone),
    [settings.eventDateISO, settings.timezone]
  );

  const reveal = (delay = 0) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: { duration: 0.7, delay, ease: 'easeOut' as const },
        };

  return (
    <section
      id="invitacion"
      className="relative overflow-hidden bg-gradient-to-b from-[#FFFDF9] via-[#FCE4EC]/40 to-[#FFFDF9] px-4 py-12 sm:py-20"
    >
      {/* Brillo ambiental suave en rosa pastel y blush */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(248,187,208,0.32),transparent_42%),radial-gradient(circle_at_85%_75%,rgba(234,209,220,0.45),transparent_45%)]"
      />

      <div className="relative z-10 mx-auto max-w-4xl">
        {/* Barra superior de navegación rápida */}
        <nav
          aria-label="Accesos rápidos de la invitación"
          className="mb-8 flex flex-wrap items-center justify-center gap-2 sm:mb-10 sm:gap-3"
        >
          <a
            href="#cuenta-regresiva"
            className="rounded-full border border-[#EAD1DC] bg-[#FFFDF9]/90 px-4 py-2 text-xs font-medium text-[#49333D] transition hover:border-[#D8B77A] hover:text-[#C2185B]"
          >
            Fecha y hora
          </a>
          <a
            href="#ubicacion"
            className="rounded-full border border-[#EAD1DC] bg-[#FFFDF9]/90 px-4 py-2 text-xs font-medium text-[#49333D] transition hover:border-[#D8B77A] hover:text-[#C2185B]"
          >
            Ubicación
          </a>
          <a
            href="#deseos"
            className="rounded-full border border-[#EAD1DC] bg-[#FFFDF9]/90 px-4 py-2 text-xs font-medium text-[#49333D] transition hover:border-[#D8B77A] hover:text-[#C2185B]"
          >
            Deseos
          </a>
          <a
            href="#confirmar"
            className="rounded-full border border-[#EAD1DC] bg-[#FFFDF9]/90 px-4 py-2 text-xs font-medium text-[#49333D] transition hover:border-[#D8B77A] hover:text-[#C2185B]"
          >
            Confirmar asistencia
          </a>
          <Link
            to="/album"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F8BBD0] bg-[#FCE4EC]/90 px-4 py-2 text-xs font-semibold text-[#C2185B] transition hover:bg-[#F8BBD0]"
          >
            <Camera className="h-3.5 w-3.5" />
            Álbum de fotos
          </Link>
        </nav>

        {/* Tarjeta editorial de papelería fina */}
        <motion.div
          initial={reduced ? undefined : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative mx-auto max-w-[780px] overflow-hidden rounded-[2.25rem] border border-[#EAD1DC] bg-[#FFFDF9] shadow-[0_28px_70px_-24px_rgba(194,24,91,0.18),0_12px_32px_-16px_rgba(73,51,61,0.1)]"
        >
          {/* Textura sutil de papel marfil y halo blush */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(252,228,236,0.45),transparent_55%),radial-gradient(ellipse_at_bottom,rgba(252,228,236,0.38),transparent_55%)]"
          />

          {/* Doble marco ornamental en dorado champagne */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-[1.75rem] border border-[#D8B77A]/55 sm:inset-5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[18px] rounded-[1.45rem] border border-[#EAD1DC]/80 sm:inset-[28px]"
          />

          {/* Acuarelas florales en esquinas opuestas (sin obstruir el contenido) */}
          <motion.div
            aria-hidden="true"
            initial={reduced ? undefined : { opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 0.92, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
            className="pointer-events-none absolute -left-10 -top-10 z-0 sm:-left-6 sm:-top-6"
          >
            <LuxuryWatercolorBouquet className="h-44 w-44 sm:h-64 sm:w-64" />
          </motion.div>

          <motion.div
            aria-hidden="true"
            initial={reduced ? undefined : { opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 0.92, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.15 }}
            className="pointer-events-none absolute -bottom-10 -right-10 z-0 sm:-bottom-6 sm:-right-6"
          >
            <LuxuryWatercolorBouquet flip className="h-44 w-44 sm:h-64 sm:w-64" />
          </motion.div>

          {/* Mariposas decorativas suaves */}
          <LuxuryButterfly
            variant="rose"
            delay={0.2}
            className="pointer-events-none absolute right-6 top-8 z-10 h-9 w-10 opacity-90 sm:right-12 sm:top-12 sm:h-12 sm:w-14"
          />
          <LuxuryButterfly
            variant="lilac"
            delay={1.4}
            className="pointer-events-none absolute bottom-12 left-6 z-10 h-8 w-9 opacity-85 sm:bottom-16 sm:left-12 sm:h-11 sm:w-12"
          />

          {/* Pequeños pétalos flotantes y destellos discretos alrededor del marco */}
          {!reduced &&
            CARD_PETALS.map((petal) => (
              <motion.span
                key={petal.id}
                aria-hidden="true"
                style={{
                  top: petal.top,
                  bottom: petal.bottom,
                  left: petal.left,
                  right: petal.right,
                  width: petal.size,
                  height: petal.size * 0.72,
                  rotate: petal.rotate,
                }}
                animate={{
                  y: [0, -7, 0],
                  opacity: [0.35, 0.7, 0.35],
                }}
                transition={{
                  duration: 4.5,
                  delay: petal.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute z-0 hidden rounded-[65%_35%_70%_30%/55%_45%_55%_45%] bg-[#F8BBD0] sm:block"
              />
            ))}

          {/* Contenido editorial centrado */}
          <div className="relative z-10 px-6 py-12 text-center sm:px-14 sm:py-16">
            {/* 1. ENCABEZADO */}
            <motion.div {...reveal(0.05)} className="flex flex-col items-center">
              <LuxuryCrownCrest className="h-11 w-16 sm:h-12 sm:w-18" />

              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-[#C2185B]/85 sm:text-xs">
                {settings.celebrationTitle.toUpperCase()}
              </p>

              <motion.h2
                initial={reduced ? undefined : { opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.85, delay: 0.15 }}
                className="font-script mt-3 bg-gradient-to-b from-[#49333D] via-[#6D3B50] to-[#C2185B] bg-clip-text px-2 text-7xl leading-[1.08] text-transparent sm:text-8xl"
              >
                {settings.birthdayName}
              </motion.h2>

              {/* Pequeño detalle floral + destellos discretos */}
              <div className="mt-1 flex items-center justify-center gap-2 text-[#D8B77A]">
                <Sparkles className="h-3.5 w-3.5 opacity-75" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#9A7A43]">
                  Una noche para recordar
                </span>
                <Sparkles className="h-3.5 w-3.5 opacity-75" />
              </div>
            </motion.div>

            {/* Imagen de invitación gráfica si fue configurada por la familia */}
            {referenceImageUrl && (
              <motion.div {...reveal(0.12)} className="mx-auto mt-7 max-w-xs">
                <div className="rounded-3xl border border-[#D8B77A]/60 bg-white p-2 shadow-md">
                  <img
                    src={referenceImageUrl}
                    alt={`Invitación oficial de los XV años de ${settings.birthdayName}`}
                    className="max-h-72 w-full rounded-2xl object-contain"
                  />
                </div>
              </motion.div>
            )}

            {/* 2. MENSAJE */}
            <motion.div {...reveal(0.18)} className="mx-auto mt-7 max-w-xl">
              <p className="font-serif-elegant text-xl italic leading-relaxed text-[#49333D]/90 sm:text-[1.65rem]">
                “{settings.invitationMessage}”
              </p>
            </motion.div>

            <LuxuryFloralDivider className="my-7" />

            {/* 3. FECHA Y HORA (22 protagonista) */}
            <motion.div
              {...reveal(0.24)}
              aria-label="Fecha y hora del evento"
              className="mx-auto max-w-lg"
            >
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
                <div className="border-y border-[#D8B77A]/65 py-2 text-center">
                  <span className="text-[11px] font-semibold tracking-[0.28em] text-[#49333D] sm:text-xs">
                    {dateParts.weekday}
                  </span>
                </div>

                <div className="px-2 sm:px-4">
                  <span className="font-serif-elegant block text-6xl font-semibold leading-none tracking-tight text-[#C2185B] sm:text-7xl">
                    {dateParts.day}
                  </span>
                </div>

                <div className="border-y border-[#D8B77A]/65 py-2 text-center">
                  <span className="text-[11px] font-semibold tracking-[0.28em] text-[#49333D] sm:text-xs">
                    {dateParts.month}
                  </span>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-center gap-3 text-sm font-semibold tracking-[0.26em] text-[#49333D]/85 sm:text-base">
                <span>{dateParts.year}</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-[#D8B77A]" aria-hidden="true" />
                <span className="text-[#C2185B]">{settings.eventTimeDisplay}</span>
              </div>
            </motion.div>

            <LuxuryFloralDivider className="my-8" />

            {/* 4. UBICACIÓN Y VESTIMENTA EN COMPOSICIÓN EQUILIBRADA */}
            <motion.div
              {...reveal(0.3)}
              className="mx-auto grid max-w-2xl items-center gap-8 md:grid-cols-[1.12fr_auto_1fr] md:gap-7"
            >
              {/* Bloque Ubicación */}
              <div className="flex flex-col items-center px-2">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D8B77A]/70 bg-[#FCE4EC]/75 text-[#C2185B] shadow-xs">
                  <MapPin className="h-5 w-5" />
                </div>

                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9A7A43]">
                  Recepción
                </p>

                <h3 className="font-serif-elegant mt-1 text-2xl font-semibold text-[#49333D] sm:text-[1.7rem]">
                  {settings.venueName}
                </h3>

                <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#49333D]/80 sm:text-sm">
                  {settings.address}
                </p>

                <a
                  href={settings.mapsUniversalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#D8B77A] bg-white px-5 py-2 text-xs font-semibold tracking-wider text-[#49333D] shadow-2xs transition hover:border-[#C2185B] hover:bg-[#FCE4EC]/50 hover:text-[#C2185B]"
                >
                  <span>Cómo llegar en Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#C2185B]" />
                </a>
              </div>

              {/* Separador vertical dorado en escritorio / horizontal en móvil */}
              <div
                aria-hidden="true"
                className="mx-auto h-px w-24 bg-gradient-to-r from-transparent via-[#D8B77A]/70 to-transparent md:h-40 md:w-px md:bg-gradient-to-b"
              />

              {/* Bloque Vestimenta */}
              <div className="flex flex-col items-center px-2">
                <LuxuryGalaGownIllustration className="h-32 w-26 sm:h-36 sm:w-28" />
                <p className="mt-1 font-serif-elegant text-lg font-semibold text-[#49333D] sm:text-xl">
                  Código de vestimenta:{' '}
                  <span className="text-[#C2185B]">{settings.dressCode}</span>
                </p>
                <p className="mt-0.5 text-[11px] italic text-[#49333D]/65">
                  {settings.dressCodeSubtitle}
                </p>
              </div>
            </motion.div>

            <LuxuryFloralDivider className="my-8" />

            {/* 5. CONFIRMACIÓN */}
            <motion.div {...reveal(0.36)} className="flex flex-col items-center">
              <a
                href="#confirmar"
                className="group relative inline-flex min-h-[50px] items-center justify-center gap-2.5 overflow-hidden rounded-full border border-[#D8B77A]/70 bg-gradient-to-r from-[#EC78A9] via-[#D84B84] to-[#C2185B] px-9 py-3.5 text-sm font-semibold tracking-wider text-white shadow-[0_14px_30px_-10px_rgba(194,24,91,0.5)] transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0"
              >
                <Heart className="h-4 w-4 fill-white/30 transition group-hover:scale-110" />
                <span>Confirmar asistencia</span>
              </a>

              <p className="font-serif-elegant mt-4 text-base italic text-[#49333D]/75">
                {settings.closingMessage}
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
