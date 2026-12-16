import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, ImageIcon, X } from 'lucide-react';
import { OrnamentalDivider } from '@/components/common/FloralDecorations';
import { useEventSettings } from '@/hooks/useEventSettings';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

export function PersonalGallerySection() {
  const { settings } = useEventSettings();
  const reduced = useReducedMotionSafe();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const photos = [...settings.personalPhotos].sort((a, b) => a.order - b.order);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex, photos.length]);

  const activePhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  return (
    <section id="galeria" className="px-4 py-16 sm:py-20">
      <motion.div
        initial={reduced ? undefined : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65 }}
        className="mx-auto max-w-5xl"
      >
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#C2185B]">
            Recuerdos especiales
          </p>
          <h2 className="mt-2 font-serif-elegant text-3xl font-semibold text-[#49333D] sm:text-4xl">
            Galería de {settings.birthdayName}
          </h2>
          <OrnamentalDivider />
        </div>

        {photos.length === 0 ? (
          <div className="card-romantic mx-auto mt-6 max-w-xl rounded-3xl p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FCE4EC] text-[#C2185B]">
              <ImageIcon className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-serif-elegant text-xl font-semibold text-[#49333D]">
              Sesión fotográfica oficial en preparación
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#49333D]/75">
              Las fotografías oficiales de {settings.birthdayName} se publicarán directamente desde
              el panel administrativo cuando la familia las cargue.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
            {photos.map((photo, index) => (
              <motion.button
                key={photo.id}
                type="button"
                onClick={() => setSelectedIndex(index)}
                whileHover={reduced ? undefined : { y: -4 }}
                className={`group relative overflow-hidden rounded-2xl border border-[#EAD1DC] bg-[#FCE4EC]/30 text-left shadow-sm focus:outline-none focus-visible:ring-4 focus-visible:ring-[#EC78A9]/50 ${
                  index % 3 === 0 ? 'sm:row-span-2 aspect-[3/4]' : 'aspect-square'
                }`}
              >
                <img
                  src={photo.url}
                  alt={photo.caption || `Fotografía de ${settings.birthdayName}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                {photo.caption && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#49333D]/75 via-[#49333D]/35 to-transparent p-3 opacity-0 transition group-hover:opacity-100">
                    <p className="text-xs font-medium text-white">{photo.caption}</p>
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        )}
      </motion.div>

      {/* Lightbox ampliado */}
      {activePhoto && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#49333D]/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Vista ampliada de fotografía"
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2.5 text-white transition hover:bg-white/25"
            aria-label="Cerrar imagen"
          >
            <X className="h-6 w-6" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length)
                }
                className="absolute left-3 sm:left-6 rounded-full bg-white/15 p-2.5 text-white transition hover:bg-white/25"
                aria-label="Imagen anterior"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedIndex((selectedIndex + 1) % photos.length)}
                className="absolute right-3 sm:right-6 rounded-full bg-white/15 p-2.5 text-white transition hover:bg-white/25"
                aria-label="Imagen siguiente"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div className="flex max-h-[88vh] max-w-4xl flex-col items-center">
            <img
              src={activePhoto.url}
              alt={activePhoto.caption || `Fotografía de ${settings.birthdayName}`}
              className="max-h-[78vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            {activePhoto.caption && (
              <p className="mt-3 text-center text-sm text-white/90">{activePhoto.caption}</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
