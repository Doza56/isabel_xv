import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Film,
  ImagePlus,
  Loader2,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { FirebaseSetupBanner, MediaStorageBanner } from '@/components/common/FirebaseSetupBanner';
import {
  ElegantCrownIcon,
  WatercolorRoseCluster,
} from '@/components/common/FloralDecorations';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { useEventSettings } from '@/hooks/useEventSettings';
import { mediaSubmissionMetaSchema } from '@/schemas';
import { uploadGuestMedia } from '@/services/mediaService';
import type { UploadFileDraft } from '@/types';
import { formatDuration, formatFileSize } from '@/utils/formatters';
import { validateMediaFile } from '@/utils/mediaValidation';
import { checkClientCooldown, recordClientAction } from '@/utils/rateLimiter';
import type { z } from 'zod';

type UploadMetaValues = z.infer<typeof mediaSubmissionMetaSchema>;

export function UploadPage() {
  const { settings } = useEventSettings();
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [drafts, setDrafts] = useState<UploadFileDraft[]>([]);
  const [selectionErrors, setSelectionErrors] = useState<string[]>([]);
  const [progressByFile, setProgressByFile] = useState<Record<string, number>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadSuccessCount, setUploadSuccessCount] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UploadMetaValues>({
    resolver: zodResolver(mediaSubmissionMetaSchema),
    defaultValues: {
      guestName: '',
      description: '',
      website: '',
    },
  });

  // Limpiar URLs de previsualización al desmontar
  useEffect(() => {
    return () => {
      drafts.forEach((d) => URL.revokeObjectURL(d.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setSelectionErrors([]);
    setUploadSuccessCount(null);
    setSubmitError(null);

    const maxFiles = settings.mediaLimits.maxFilesPerSubmission;
    const incoming = Array.from(fileList);
    const availableSlots = Math.max(0, maxFiles - drafts.length);

    if (incoming.length > availableSlots) {
      setSelectionErrors((prev) => [
        ...prev,
        `Solo puedes seleccionar hasta ${maxFiles} archivos por envío.`,
      ]);
    }

    const toProcess = incoming.slice(0, availableSlots);
    const nextDrafts: UploadFileDraft[] = [];
    const nextErrors: string[] = [];

    for (const file of toProcess) {
      const validation = await validateMediaFile(file, settings.mediaLimits);
      if (!validation.valid || !validation.type) {
        nextErrors.push(validation.error || `Archivo "${file.name}" no válido.`);
        continue;
      }

      nextDrafts.push({
        localId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        type: validation.type,
        duration: validation.duration,
      });
    }

    if (nextErrors.length > 0) {
      setSelectionErrors((prev) => [...prev, ...nextErrors]);
    }
    if (nextDrafts.length > 0) {
      setDrafts((prev) => [...prev, ...nextDrafts]);
    }
  };

  const removeDraft = (localId: string) => {
    setDrafts((prev) => {
      const target = prev.find((d) => d.localId === localId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((d) => d.localId !== localId);
    });
  };

  const onSubmit = async (values: UploadMetaValues) => {
    setSubmitError(null);
    setUploadSuccessCount(null);

    if (values.website) return;

    if (drafts.length === 0) {
      setSubmitError('Selecciona al menos una fotografía o video antes de enviar.');
      return;
    }

    const cooldown = checkClientCooldown('media_upload', 15_000);
    if (!cooldown.allowed) {
      setSubmitError(
        `Por favor espera ${cooldown.retryAfterSeconds}s antes de realizar otro envío.`
      );
      return;
    }

    setUploading(true);
    let uploaded = 0;

    try {
      for (const draft of drafts) {
        await uploadGuestMedia({
          guestName: values.guestName,
          description: values.description || '',
          file: draft.file,
          type: draft.type,
          mimeType: draft.file.type || (draft.type === 'video' ? 'video/mp4' : 'image/jpeg'),
          duration: draft.duration,
          onProgress: (percent) => {
            setProgressByFile((prev) => ({ ...prev, [draft.localId]: percent }));
          },
        });
        uploaded += 1;
      }

      recordClientAction('media_upload');
      drafts.forEach((d) => URL.revokeObjectURL(d.previewUrl));
      setDrafts([]);
      setProgressByFile({});
      setUploadSuccessCount(uploaded);
      reset();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al subir tus recuerdos. Verifica tu conexión e inténtalo de nuevo.'
      );
    } finally {
      setUploading(false);
    }
  };

  const totalProgress =
    drafts.length === 0
      ? 0
      : Math.round(
          drafts.reduce((acc, d) => acc + (progressByFile[d.localId] ?? 0), 0) / drafts.length
        );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FCE4EC]/55 via-white to-[#FCE4EC]/30 text-[#49333D]">
      <WatercolorRoseCluster className="pointer-events-none fixed -left-16 -top-12 h-52 w-52 opacity-55" />

      <div className="relative z-10 mx-auto max-w-3xl px-4 py-8 sm:py-12">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/album"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAD1DC] bg-white px-4 py-2 text-xs font-semibold text-[#49333D] transition hover:border-[#EC78A9] hover:text-[#C2185B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al álbum
          </Link>
          <Link
            to="/"
            className="text-xs font-semibold text-[#C2185B] hover:underline"
          >
            Ver invitación
          </Link>
        </div>

        <div className="card-romantic rounded-[2rem] p-6 sm:p-10">
          <div className="text-center">
            <ElegantCrownIcon className="mx-auto h-9 w-12" />
            <h1 className="mt-2 font-serif-elegant text-3xl font-semibold text-[#49333D] sm:text-4xl">
              Compartir mis recuerdos
            </h1>
            <p className="mt-2 text-sm text-[#49333D]/75">
              Sube tus fotos y videos de los XV años de {settings.birthdayName}. Permanecerán
              privados hasta que sean aprobados para el álbum público.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            <FirebaseSetupBanner context="Configura Firebase (.env.local) para registrar recuerdos en Firestore." />
            <MediaStorageBanner />
          </div>

          {uploadSuccessCount !== null && (
            <div
              role="status"
              className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center text-emerald-900"
            >
              <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
              <p className="mt-2 font-serif-elegant text-xl font-semibold">
                ¡Recuerdos enviados con éxito!
              </p>
              <p className="mt-1 text-xs leading-relaxed">
                Se subieron {uploadSuccessCount} archivo(s) de forma segura. En cuanto{' '}
                {settings.birthdayName} los apruebe, aparecerán en la galería pública.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <Link
                  to="/album"
                  className="rounded-full bg-emerald-700 px-5 py-2 text-xs font-semibold text-white"
                >
                  Ir al álbum
                </Link>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
            <div className="hidden" aria-hidden="true">
              <label htmlFor="upload-website">Sitio web</label>
              <input id="upload-website" type="text" tabIndex={-1} {...register('website')} />
            </div>

            <div>
              <label
                htmlFor="upload-guest-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#49333D]"
              >
                Tu nombre *
              </label>
              <input
                id="upload-guest-name"
                type="text"
                placeholder="Ej. Camila Rojas"
                disabled={uploading}
                {...register('guestName')}
                className="w-full rounded-xl border border-[#EAD1DC] bg-white px-4 py-3 text-sm text-[#49333D] outline-none transition focus:border-[#EC78A9] focus:ring-2 focus:ring-[#F8BBD0]"
              />
              {errors.guestName && (
                <p className="mt-1 text-xs text-[#C2185B]">{errors.guestName.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="upload-description"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#49333D]"
              >
                Mensaje o dedicatoria (opcional)
              </label>
              <input
                id="upload-description"
                type="text"
                placeholder="Ej. En el vals con toda la familia"
                disabled={uploading}
                {...register('description')}
                className="w-full rounded-xl border border-[#EAD1DC] bg-white px-4 py-3 text-sm text-[#49333D] outline-none transition focus:border-[#EC78A9] focus:ring-2 focus:ring-[#F8BBD0]"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-[#C2185B]">{errors.description.message}</p>
              )}
            </div>

            {/* Selector de archivos (galería + cámara) */}
            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#49333D]">
                Fotografías y videos *
              </span>

              <input
                ref={galleryInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime"
                onChange={(e) => {
                  void handleFilesSelected(e.target.files);
                  e.target.value = '';
                }}
                className="sr-only"
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*,video/*"
                capture="environment"
                onChange={(e) => {
                  void handleFilesSelected(e.target.files);
                  e.target.value = '';
                }}
                className="sr-only"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => galleryInputRef.current?.click()}
                  className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#EC78A9]/60 bg-[#FCE4EC]/35 p-4 text-center transition hover:bg-[#FCE4EC]/65 disabled:opacity-60"
                >
                  <ImagePlus className="h-6 w-6 text-[#C2185B]" />
                  <span className="text-xs font-semibold text-[#49333D]">
                    Seleccionar de galería
                  </span>
                  <span className="text-[11px] text-[#49333D]/65">
                    Múltiples fotos o videos
                  </span>
                </button>

                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#D8B77A]/70 bg-white p-4 text-center transition hover:bg-[#FCE4EC]/35 disabled:opacity-60"
                >
                  <Camera className="h-6 w-6 text-[#C2185B]" />
                  <span className="text-xs font-semibold text-[#49333D]">
                    Usar cámara del celular
                  </span>
                  <span className="text-[11px] text-[#49333D]/65">
                    Capturar momento en vivo
                  </span>
                </button>
              </div>

              <p className="mt-2 text-[11px] leading-relaxed text-[#49333D]/65">
                Formatos: JPG, PNG, WEBP (máx. {settings.mediaLimits.maxPhotoSizeMB} MB) · MP4, MOV
                (máx. {settings.mediaLimits.maxVideoSizeMB} MB y{' '}
                {settings.mediaLimits.maxVideoDurationSeconds}s). Hasta{' '}
                {settings.mediaLimits.maxFilesPerSubmission} archivos por envío.
              </p>
            </div>

            {selectionErrors.length > 0 && (
              <div
                role="alert"
                className="space-y-1 rounded-xl border border-[#C2185B]/30 bg-[#FCE4EC] p-3 text-xs text-[#C2185B]"
              >
                {selectionErrors.map((errMsg, idx) => (
                  <p key={idx}>{errMsg}</p>
                ))}
              </div>
            )}

            {/* Previsualización */}
            {drafts.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#49333D]">
                  Archivos seleccionados ({drafts.length})
                </p>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {drafts.map((draft) => {
                    const progress = progressByFile[draft.localId] ?? 0;
                    return (
                      <div
                        key={draft.localId}
                        className="relative overflow-hidden rounded-2xl border border-[#EAD1DC] bg-white shadow-xs"
                      >
                        <div className="aspect-square bg-[#FCE4EC]/30">
                          {draft.type === 'video' ? (
                            <video
                              src={draft.previewUrl}
                              preload="metadata"
                              muted
                              playsInline
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <img
                              src={draft.previewUrl}
                              alt={draft.file.name}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>

                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#49333D]/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                          {draft.type === 'video' ? (
                            <>
                              <Film className="h-2.5 w-2.5" />
                              {draft.duration ? formatDuration(draft.duration) : 'Video'}
                            </>
                          ) : (
                            'Foto'
                          )}
                        </span>

                        {!uploading && (
                          <button
                            type="button"
                            onClick={() => removeDraft(draft.localId)}
                            className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-[#C2185B] shadow-xs hover:bg-white"
                            aria-label={`Quitar ${draft.file.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}

                        <div className="p-2">
                          <p className="truncate text-[11px] font-medium text-[#49333D]">
                            {draft.file.name}
                          </p>
                          <p className="text-[10px] text-[#49333D]/60">
                            {formatFileSize(draft.file.size)}
                          </p>
                          {uploading && (
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#FCE4EC]">
                              <div
                                className="h-full bg-[#C2185B] transition-all"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {uploading && (
              <div className="rounded-2xl border border-[#EAD1DC] bg-[#FCE4EC]/40 p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-[#C2185B]">
                  <span>Subiendo recuerdos de forma segura...</span>
                  <span>{totalProgress}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] transition-all"
                    style={{ width: `${totalProgress}%` }}
                  />
                </div>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-[#C2185B]/30 bg-[#FCE4EC] px-3.5 py-2.5 text-xs font-medium text-[#C2185B]"
              >
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={uploading || drafts.length === 0}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-105 disabled:opacity-55"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Subiendo archivos...
                </>
              ) : (
                <>
                  <UploadCloud className="h-4 w-4" />
                  Enviar al álbum de {settings.birthdayName}
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
