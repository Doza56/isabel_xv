import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { AlertTriangle, Download, Printer, QrCode } from 'lucide-react';
import { ElegantCrownIcon, OrnamentalDivider } from '@/components/common/FloralDecorations';
import { resolveProductionAlbumUrl } from '@/config/eventConfig';
import { useEventSettings } from '@/hooks/useEventSettings';

export function QrPosterCard() {
  const { settings } = useEventSettings();
  const { url: targetUrl, isConfiguredProductionUrl } = resolveProductionAlbumUrl(
    settings.productionUrl
  );

  const [pngDataUrl, setPngDataUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');

  useEffect(() => {
    if (!targetUrl) return;
    let active = true;

    const generate = async () => {
      try {
        const [png, svg] = await Promise.all([
          QRCode.toDataURL(targetUrl, {
            width: 1024,
            margin: 2,
            color: { dark: '#49333D', light: '#FFFFFF' },
            errorCorrectionLevel: 'H',
          }),
          QRCode.toString(targetUrl, {
            type: 'svg',
            margin: 2,
            color: { dark: '#49333D', light: '#FFFFFF' },
            errorCorrectionLevel: 'H',
          }),
        ]);
        if (active) {
          setPngDataUrl(png);
          setSvgMarkup(svg);
        }
      } catch (err) {
        console.error('Error generando QR:', err);
      }
    };

    void generate();
    return () => {
      active = false;
    };
  }, [targetUrl]);

  const handleDownloadPng = () => {
    if (!pngDataUrl) return;
    const link = document.createElement('a');
    link.href = pngDataUrl;
    link.download = 'qr-album-isabel-xv.png';
    link.click();
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'qr-album-isabel-xv.svg';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPoster = () => {
    window.print();
  };

  return (
    <section
      id="qr-album"
      className="mx-auto max-w-4xl px-4 py-12"
      aria-labelledby="qr-section-title"
    >
      <div className="card-romantic rounded-[2rem] p-6 sm:p-10">
        <div className="grid items-center gap-8 md:grid-cols-[0.95fr_1.05fr]">
          {/* Cartel imprimible */}
          <div className="mx-auto w-full max-w-xs rounded-3xl border-2 border-[#D8B77A]/60 bg-gradient-to-b from-[#FCE4EC]/70 via-white to-[#FCE4EC]/60 p-6 text-center shadow-md print:shadow-none">
            <ElegantCrownIcon className="mx-auto h-9 w-12" />
            <p className="mt-2 font-script text-4xl text-[#C2185B]">
              {settings.birthdayName} XV
            </p>
            <p className="mt-1 font-serif-elegant text-base font-semibold text-[#49333D]">
              ¡Comparte tus recuerdos con {settings.birthdayName}!
            </p>
            <OrnamentalDivider className="my-3" />

            <div className="mx-auto flex aspect-square w-48 items-center justify-center rounded-2xl border border-[#EAD1DC] bg-white p-3 shadow-xs">
              {pngDataUrl ? (
                <img
                  src={pngDataUrl}
                  alt={`Código QR para subir recuerdos al álbum de ${settings.birthdayName}`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <QrCode className="h-16 w-16 text-[#EC78A9]" />
              )}
            </div>

            <p className="mt-3 text-[11px] font-medium text-[#49333D]/75">
              Escanea con la cámara de tu celular para ver y subir fotos y videos
            </p>
          </div>

          {/* Controles y estado de URL definitiva */}
          <div className="print:hidden">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FCE4EC] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#C2185B]">
              <QrCode className="h-3.5 w-3.5" />
              Cartel y Código QR
            </div>
            <h2
              id="qr-section-title"
              className="mt-3 font-serif-elegant text-2xl font-semibold text-[#49333D] sm:text-3xl"
            >
              ¡Comparte tus recuerdos con {settings.birthdayName}!
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#49333D]/80">
              Descarga el código QR en alta resolución (PNG o SVG) para colocarlo en las mesas del
              local o en el recibidor de {settings.venueName}.
            </p>

            {!isConfiguredProductionUrl && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-semibold">URL definitiva de producción no configurada</p>
                  <p className="mt-0.5 leading-relaxed">
                    Actualmente estás viendo una dirección temporal ({targetUrl || 'local'}). Antes
                    de imprimir el cartel definitivo, configura{' '}
                    <code className="rounded bg-amber-100 px-1">VITE_PRODUCTION_URL</code> o
                    guárdala en{' '}
                    <span className="font-semibold">/admin/configuracion</span>.
                  </p>
                </div>
              </div>
            )}

            {targetUrl && (
              <p className="mt-4 break-all rounded-xl border border-[#EAD1DC] bg-[#FCE4EC]/30 px-3.5 py-2 text-xs text-[#49333D]/80">
                Destino del QR: <strong className="text-[#C2185B]">{targetUrl}</strong>
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={!pngDataUrl}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Descargar PNG (1024px)
              </button>

              <button
                type="button"
                onClick={handleDownloadSvg}
                disabled={!svgMarkup}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#EC78A9] bg-white px-5 py-2.5 text-xs font-semibold text-[#C2185B] transition hover:bg-[#FCE4EC]/50 disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Descargar SVG
              </button>

              <button
                type="button"
                onClick={handlePrintPoster}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#EAD1DC] bg-white px-5 py-2.5 text-xs font-semibold text-[#49333D] transition hover:bg-[#FCE4EC]/40"
              >
                <Printer className="h-4 w-4" />
                Imprimir cartel
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
