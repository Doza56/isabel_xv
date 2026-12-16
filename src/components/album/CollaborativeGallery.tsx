import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  ImageIcon,
  Loader2,
  Play,
  Upload,
  X,
} from 'lucide-react';
import { FirebaseSetupBanner } from '@/components/common/FirebaseSetupBanner';
import { isFirebaseConfigured } from '@/firebase/client';
import { useEventSettings } from '@/hooks/useEventSettings';
import { resolveMediaUrl, subscribeApprovedMedia } from '@/services/mediaService';
import type { MediaItem } from '@/types';
import { formatDuration, formatShortDate } from '@/utils/formatters';

const PAGE_STEP = 12;

interface MediaCardProps {
  item: MediaItem;
  allowDownload: boolean;
  onOpen: (item: MediaItem, fullUrl: string) => void;
  timezone: string;
}

function AlbumMediaCard({ item, allowDownload, onOpen, timezone }: MediaCardProps) {
  const [thumbUrl, setThumbUrl] = useState<string>('');
  const [fullUrl, setFullUrl] = useState<string>('');
  const [loadingUrl, setLoadingUrl] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (item.downloadUrl) {
        if (active) {
          setThumbUrl(item.thumbnailUrl || item.downloadUrl);
          setFullUrl(item.downloadUrl);
          setLoadingUrl(false);
        }
        return;
      }

      try {
        const previewPath = item.thumbnailPath || item.storagePath;
        const resolvedPreview = await resolveMediaUrl(previewPath);
        const resolvedFull =
          previewPath === item.storagePath
            ? resolvedPreview
            : await resolveMediaUrl(item.storagePath);

        if (active) {
          setThumbUrl(resolvedPreview);
          setFullUrl(resolvedFull);
          setLoadingUrl(false);
        }
      } catch {
        if (active) setLoadingUrl(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [item.downloadUrl, item.storagePath, item.thumbnailPath, item.thumbnailUrl]);

  return (
    <article className="mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-[#EAD1DC] bg-white shadow-sm transition hover:shadow-md">
      <button
        type="button"
        onClick={() => fullUrl && onOpen(item, fullUrl)}
        className="group relative block w-full bg-[#FCE4EC]/30 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-[#EC78A9]/50"
        aria-label={`Ver ${item.type === 'video' ? 'video' : 'fotografía'} de ${item.guestName}`}
      >
        {loadingUrl ? (
          <div className="flex h-52 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#EC78A9]" />
          </div>
        ) : item.type === 'video' ? (
          <div className="relative">
            <video
              src={fullUrl}
              preload="metadata"
              muted
              playsInline
              className="max-h-[420px] w-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-[#49333D]/25 transition group-hover:bg-[#49333D]/35">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#C2185B] shadow-lg">
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              </span>
            </div>
          </div>
        ) : (
          <img
            src={thumbUrl || fullUrl}
            alt={item.description || `Recuerdo compartido por ${item.guestName}`}
            loading="lazy"
            onError={() => {
              if (fullUrl && thumbUrl !== fullUrl) {
                setThumbUrl(fullUrl);
              }
            }}
            className="w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        )}

        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#49333D]/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-xs">
          {item.type === 'video' ? (
            <>
              <Film className="h-3 w-3" />
              Video {item.duration ? `· ${formatDuration(item.duration)}` : ''}
            </>
          ) : (
            <>
              <ImageIcon className="h-3 w-3" />
              Foto
            </>
          )}
        </span>
      </button>

      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#49333D]">{item.guestName}</p>
            <p className="text-[11px] text-[#49333D]/60">
              {formatShortDate(item.approvedAt ?? item.createdAt, timezone)}
            </p>
          </div>
          {allowDownload && fullUrl && (
            <a
              href={fullUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              aria-label={`Descargar recuerdo de ${item.guestName}`}
              className="rounded-full p-2 text-[#49333D]/70 transition hover:bg-[#FCE4EC] hover:text-[#C2185B]"
            >
              <Download className="h-4 w-4" />
            </a>
          )}
        </div>
        {item.description && (
          <p className="mt-2 text-xs leading-relaxed text-[#49333D]/80">{item.description}</p>
        )}
      </div>
    </article>
  );
}

export function CollaborativeGallery() {
  const { settings } = useEventSettings();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [limitCount, setLimitCount] = useState(PAGE_STEP);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'image' | 'video'>('all');
  const [lightboxState, setLightboxState] = useState<{
    index: number;
    urls: Record<string, string>;
  } | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeApprovedMedia(
      limitCount,
      (nextItems) => {
        setItems(nextItems);
        setLoadError(null);
        setLoading(false);
      },
      (err) => {
        setLoadError(err.message);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [limitCount]);

  const filteredItems = items.filter((item) =>
    filterType === 'all' ? true : item.type === filterType
  );

  const openLightbox = async (item: MediaItem, knownUrl: string) => {
    const idx = filteredItems.findIndex((x) => x.id === item.id);
    if (idx === -1) return;
    setLightboxState({ index: idx, urls: { [item.id]: knownUrl } });
  };

  const activeItem =
    lightboxState !== null ? filteredItems[lightboxState.index] ?? null : null;

  useEffect(() => {
    if (!lightboxState || !activeItem) return;
    if (lightboxState.urls[activeItem.id]) return;

    if (activeItem.downloadUrl) {
      setLightboxState((prev) =>
        prev
          ? {
              ...prev,
              urls: { ...prev.urls, [activeItem.id]: activeItem.downloadUrl! },
            }
          : null
      );
      return;
    }

    let active = true;
    resolveMediaUrl(activeItem.storagePath).then((url) => {
      if (active && url) {
        setLightboxState((prev) =>
          prev
            ? {
                ...prev,
                urls: { ...prev.urls, [activeItem.id]: url },
              }
            : null
        );
      }
    });
    return () => {
      active = false;
    };
  }, [activeItem, lightboxState]);

  useEffect(() => {
    if (!lightboxState) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxState(null);
      if (e.key === 'ArrowRight') {
        setLightboxState((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % filteredItems.length } : null
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxState((prev) =>
          prev
            ? { ...prev, index: (prev.index - 1 + filteredItems.length) % filteredItems.length }
            : null
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filteredItems.length, lightboxState]);

  const activeUrl =
    lightboxState && activeItem ? lightboxState.urls[activeItem.id] || '' : '';

  return (
    <section id="galeria-album" className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif-elegant text-2xl font-semibold text-[#49333D] sm:text-3xl">
            Recuerdos compartidos
          </h2>
          <p className="text-xs text-[#49333D]/70">
            Se actualiza automáticamente cuando Isabel aprueba nuevos momentos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'image', 'video'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterType(tab)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                filterType === tab
                  ? 'bg-[#C2185B] text-white shadow-xs'
                  : 'border border-[#EAD1DC] bg-white text-[#49333D] hover:bg-[#FCE4EC]/50'
              }`}
            >
              {tab === 'all' ? 'Todos' : tab === 'image' ? 'Fotos' : 'Videos'}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6 space-y-3">
        <FirebaseSetupBanner context="Configura Firebase (.env.local) para visualizar en tiempo real las fotos y videos aprobados del álbum colaborativo." />
        {loadError && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
          >
            Error cargando el álbum: {loadError}
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-16 text-sm text-[#49333D]/75">
          <Loader2 className="h-5 w-5 animate-spin text-[#C2185B]" />
          Cargando recuerdos aprobados...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="card-romantic rounded-3xl p-10 text-center">
          <Camera className="mx-auto h-10 w-10 text-[#EC78A9]" />
          <h3 className="mt-3 font-serif-elegant text-2xl font-semibold text-[#49333D]">
            Aún no hay recuerdos publicados en esta vista
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#49333D]/75">
            ¡Sé parte de la historia! Sube tus fotografías y videos desde tu celular; aparecerán aquí
            en cuanto Isabel los apruebe.
          </p>
          <Link
            to="/subir"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] px-6 py-2.5 text-sm font-semibold text-white shadow-md"
          >
            <Upload className="h-4 w-4" />
            Compartir mis fotografías
          </Link>
        </div>
      ) : (
        <>
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {filteredItems.map((item) => (
              <AlbumMediaCard
                key={item.id}
                item={item}
                allowDownload={settings.mediaLimits.allowGuestDownloads}
                onOpen={(selected, url) => void openLightbox(selected, url)}
                timezone={settings.timezone}
              />
            ))}
          </div>

          {items.length >= limitCount && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setLimitCount((prev) => prev + PAGE_STEP)}
                className="rounded-full border border-[#EC78A9] bg-white px-6 py-3 text-sm font-semibold text-[#C2185B] transition hover:bg-[#FCE4EC]"
              >
                Cargar más recuerdos
              </button>
            </div>
          )}
        </>
      )}

      {/* Lightbox */}
      {lightboxState && activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#49333D]/92 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Visor de recuerdo"
        >
          <button
            type="button"
            onClick={() => setLightboxState(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
            aria-label="Cerrar visor"
          >
            <X className="h-6 w-6" />
          </button>

          {filteredItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxState((prev) =>
                    prev
                      ? {
                          ...prev,
                          index: (prev.index - 1 + filteredItems.length) % filteredItems.length,
                        }
                      : null
                  )
                }
                className="absolute left-3 sm:left-6 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
                aria-label="Recuerdo anterior"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxState((prev) =>
                    prev ? { ...prev, index: (prev.index + 1) % filteredItems.length } : null
                  )
                }
                className="absolute right-3 sm:right-6 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
                aria-label="Siguiente recuerdo"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col items-center">
            {!activeUrl ? (
              <Loader2 className="h-10 w-10 animate-spin text-white" />
            ) : activeItem.type === 'video' ? (
              <video
                src={activeUrl}
                controls
                autoPlay
                playsInline
                className="max-h-[75vh] w-full rounded-2xl bg-black shadow-2xl"
              />
            ) : (
              <img
                src={activeUrl}
                alt={activeItem.description || `Recuerdo de ${activeItem.guestName}`}
                className="max-h-[75vh] w-auto rounded-2xl object-contain shadow-2xl"
              />
            )}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-center text-white">
              <div>
                <p className="text-sm font-semibold">{activeItem.guestName}</p>
                {activeItem.description && (
                  <p className="text-xs text-white/80">{activeItem.description}</p>
                )}
              </div>
              {settings.mediaLimits.allowGuestDownloads && activeUrl && (
                <a
                  href={activeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25"
                >
                  <Download className="h-3.5 w-3.5" />
                  Descargar
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
