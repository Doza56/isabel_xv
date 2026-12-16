import { Link } from 'react-router-dom';
import { ArrowLeft, Camera, CheckCircle2, Eye, ShieldCheck, Upload } from 'lucide-react';
import { CollaborativeGallery } from '@/components/album/CollaborativeGallery';
import { QrPosterCard } from '@/components/album/QrPosterCard';
import {
  ButterflyAccent,
  ElegantCrownIcon,
  OrnamentalDivider,
  WatercolorRoseCluster,
} from '@/components/common/FloralDecorations';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { useEventSettings } from '@/hooks/useEventSettings';

export function AlbumPage() {
  const { settings } = useEventSettings();

  return (
    <div className="min-h-screen bg-white text-[#49333D]">
      {/* Portada independiente del Álbum Colaborativo */}
      <header className="relative overflow-hidden bg-gradient-to-b from-[#FCE4EC]/75 via-[#F8BBD0]/25 to-white px-4 pt-8 pb-14 print:hidden">
        <WatercolorRoseCluster className="pointer-events-none absolute -left-14 -top-10 h-56 w-56 opacity-75" />
        <WatercolorRoseCluster
          flip
          className="pointer-events-none absolute -right-14 top-4 h-56 w-56 opacity-75"
        />
        <ButterflyAccent className="pointer-events-none absolute right-[15%] top-14 h-9 w-9" />

        <div className="relative z-10 mx-auto max-w-4xl">
          <div className="mb-8 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#EAD1DC] bg-white/90 px-4 py-2 text-xs font-semibold text-[#49333D] transition hover:border-[#EC78A9] hover:text-[#C2185B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver a la invitación
            </Link>
            <Link
              to="/subir"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C2185B] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:brightness-105"
            >
              <Upload className="h-3.5 w-3.5" />
              Subir recuerdos
            </Link>
          </div>

          <div className="text-center">
            <ElegantCrownIcon className="mx-auto h-10 w-14" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.26em] text-[#C2185B]">
              Nuestros recuerdos — {settings.celebrationTitle} de {settings.birthdayName}
            </p>
            <h1 className="mt-2 font-script text-6xl text-[#C2185B] sm:text-7xl">
              {settings.birthdayName} XV
            </h1>
            <p className="mx-auto mt-3 max-w-xl font-serif-elegant text-xl italic leading-relaxed text-[#49333D] sm:text-2xl">
              “Cada fotografía cuenta una historia. Ayúdanos a conservar los momentos más bonitos
              de esta noche”
            </p>

            <OrnamentalDivider />

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/subir"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] px-7 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-105"
              >
                <Upload className="h-4 w-4" />
                Compartir mis fotografías
              </Link>
              <a
                href="#galeria-album"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#EC78A9] bg-white px-7 py-3 text-sm font-semibold text-[#C2185B] transition hover:bg-[#FCE4EC]/60"
              >
                <Eye className="h-4 w-4" />
                Ver álbum
              </a>
            </div>
          </div>

          {/* Explicación sencilla del sistema */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#EAD1DC] bg-white/90 p-5 text-center shadow-xs">
              <Camera className="mx-auto h-6 w-6 text-[#C2185B]" />
              <h2 className="mt-2 text-sm font-semibold text-[#49333D]">1. Elige tus momentos</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#49333D]/75">
                Selecciona fotos o videos desde tu galería o cámara sin necesidad de crear cuenta.
              </p>
            </div>
            <div className="rounded-2xl border border-[#EAD1DC] bg-white/90 p-5 text-center shadow-xs">
              <ShieldCheck className="mx-auto h-6 w-6 text-[#C2185B]" />
              <h2 className="mt-2 text-sm font-semibold text-[#49333D]">2. Revisión privada</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#49333D]/75">
                Cada archivo se guarda en privado hasta que {settings.birthdayName} lo aprueba.
              </p>
            </div>
            <div className="rounded-2xl border border-[#EAD1DC] bg-white/90 p-5 text-center shadow-xs">
              <CheckCircle2 className="mx-auto h-6 w-6 text-[#C2185B]" />
              <h2 className="mt-2 text-sm font-semibold text-[#49333D]">3. Álbum en vivo</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#49333D]/75">
                Los recuerdos aprobados aparecen al instante para celebrar y conservar juntos.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main>
        <div className="print:hidden">
          <CollaborativeGallery />
        </div>
        <QrPosterCard />
      </main>

      <div className="print:hidden">
        <SiteFooter />
      </div>
    </div>
  );
}
