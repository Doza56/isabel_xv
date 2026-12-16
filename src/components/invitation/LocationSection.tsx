import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, ExternalLink, MapPin, Navigation } from 'lucide-react';
import { OrnamentalDivider } from '@/components/common/FloralDecorations';
import { useEventSettings } from '@/hooks/useEventSettings';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

export function LocationSection() {
  const { settings } = useEventSettings();
  const reduced = useReducedMotionSafe();
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    const fullText = `${settings.venueName} — ${settings.address}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Fallback para navegadores sin clipboard API
      const textarea = document.createElement('textarea');
      textarea.value = fullText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  return (
    <section id="ubicacion" className="px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C2185B]">
            Recepción
          </p>
          <h2 className="font-serif-elegant mt-2 text-3xl font-semibold text-[#49333D] sm:text-4xl">
            ¿Dónde celebraremos?
          </h2>
          <OrnamentalDivider className="my-5" />
        </div>

        <motion.div
          initial={reduced ? undefined : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="card-romantic overflow-hidden rounded-3xl p-5 sm:p-8"
        >
          <div className="grid items-center gap-6 md:grid-cols-12">
            {/* Detalles de dirección */}
            <div className="flex flex-col items-center text-center md:col-span-5 md:items-start md:text-left">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCE4EC] text-[#C2185B]">
                <MapPin className="h-6 w-6" />
              </div>

              <h3 className="font-serif-elegant mt-4 text-2xl font-bold text-[#49333D]">
                {settings.venueName}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[#49333D]/85">
                {settings.address}
              </p>

              <p className="mt-2 text-xs text-[#49333D]/65">
                {settings.eventDateDisplay} · {settings.eventTimeDisplay}
              </p>

              <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row md:flex-col">
                <a
                  href={settings.mapsUniversalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-105"
                >
                  <Navigation className="h-4 w-4" />
                  <span>CÓMO LLEGAR</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                </a>

                <button
                  type="button"
                  onClick={() => void handleCopyAddress()}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#EAD1DC] bg-white px-5 py-2.5 text-sm font-medium text-[#49333D] transition hover:border-[#EC78A9] hover:bg-[#FCE4EC]/40"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      <span className="text-emerald-700">Dirección copiada</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#C2185B]" />
                      <span>Copiar dirección</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Mapa interactivo de Google Maps */}
            <div className="md:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-[#EAD1DC] bg-[#FCE4EC]/30 shadow-sm">
                <iframe
                  title={`Mapa de ubicación de ${settings.venueName}`}
                  src={settings.mapsEmbedUrl}
                  className="h-72 w-full border-0 sm:h-80"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
