import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, ImagePlus, Loader2, Music, Save, Trash2, Upload } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { MediaStorageBanner } from '@/components/common/FirebaseSetupBanner';
import { useEventSettings } from '@/hooks/useEventSettings';
import { eventSettingsSchema } from '@/schemas';
import {
  deletePublicAsset,
  saveEventSettings,
  uploadPublicAsset,
} from '@/services/settingsService';
import type { PersonalPhoto } from '@/types';
import type { z } from 'zod';

type SettingsFormValues = z.infer<typeof eventSettingsSchema>;

export function AdminSettingsPage() {
  const { settings } = useEventSettings();
  const [savedBanner, setSavedBanner] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [assetBusy, setAssetBusy] = useState(false);
  const [assetError, setAssetError] = useState<string | null>(null);
  const [photoCaption, setPhotoCaption] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(eventSettingsSchema),
    defaultValues: {
      birthdayName: settings.birthdayName,
      celebrationTitle: settings.celebrationTitle,
      eventDateISO: settings.eventDateISO,
      eventTime24: settings.eventTime24,
      eventDateDisplay: settings.eventDateDisplay,
      eventTimeDisplay: settings.eventTimeDisplay,
      venueName: settings.venueName,
      address: settings.address,
      mapsUniversalUrl: settings.mapsUniversalUrl,
      mapsEmbedUrl: settings.mapsEmbedUrl,
      dressCode: settings.dressCode,
      dressCodeSubtitle: settings.dressCodeSubtitle,
      invitationMessage: settings.invitationMessage,
      closingMessage: settings.closingMessage,
      maxCompanionsPerGuest: settings.maxCompanionsPerGuest,
      productionUrl: settings.productionUrl,
      mediaLimits: settings.mediaLimits,
      musicSettings: settings.musicSettings,
    },
  });

  useEffect(() => {
    reset({
      birthdayName: settings.birthdayName,
      celebrationTitle: settings.celebrationTitle,
      eventDateISO: settings.eventDateISO,
      eventTime24: settings.eventTime24,
      eventDateDisplay: settings.eventDateDisplay,
      eventTimeDisplay: settings.eventTimeDisplay,
      venueName: settings.venueName,
      address: settings.address,
      mapsUniversalUrl: settings.mapsUniversalUrl,
      mapsEmbedUrl: settings.mapsEmbedUrl,
      dressCode: settings.dressCode,
      dressCodeSubtitle: settings.dressCodeSubtitle,
      invitationMessage: settings.invitationMessage,
      closingMessage: settings.closingMessage,
      maxCompanionsPerGuest: settings.maxCompanionsPerGuest,
      productionUrl: settings.productionUrl,
      mediaLimits: settings.mediaLimits,
      musicSettings: settings.musicSettings,
    });
  }, [reset, settings]);

  const onSubmit = async (values: SettingsFormValues) => {
    setSaveError(null);
    setSavedBanner(false);
    try {
      await saveEventSettings({
        ...values,
        eventName: `${values.birthdayName} XV — Una noche para recordar`,
      });
      setSavedBanner(true);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Error guardando configuración');
    }
  };

  const handleUploadPersonalPhoto = async (file: File | undefined) => {
    if (!file) return;
    setAssetBusy(true);
    setAssetError(null);
    try {
      const { url, storagePath } = await uploadPublicAsset('personal-gallery', file);
      const nextPhoto: PersonalPhoto = {
        id: `${Date.now()}`,
        url,
        storagePath,
        caption: photoCaption.trim(),
        order: settings.personalPhotos.length + 1,
      };
      await saveEventSettings({
        personalPhotos: [...settings.personalPhotos, nextPhoto],
      });
      setPhotoCaption('');
    } catch (err) {
      setAssetError(err instanceof Error ? err.message : 'Error subiendo fotografía');
    } finally {
      setAssetBusy(false);
    }
  };

  const handleRemovePersonalPhoto = async (photo: PersonalPhoto) => {
    if (!window.confirm('¿Eliminar esta fotografía de la galería personal?')) return;
    setAssetBusy(true);
    setAssetError(null);
    try {
      await deletePublicAsset(photo.storagePath);
      await saveEventSettings({
        personalPhotos: settings.personalPhotos.filter((p) => p.id !== photo.id),
      });
    } catch (err) {
      setAssetError(err instanceof Error ? err.message : 'Error eliminando fotografía');
    } finally {
      setAssetBusy(false);
    }
  };

  const handleUploadReferenceImage = async (file: File | undefined) => {
    if (!file) return;
    setAssetBusy(true);
    setAssetError(null);
    try {
      const { url } = await uploadPublicAsset('reference', file);
      await saveEventSettings({ referenceInvitationImageUrl: url });
    } catch (err) {
      setAssetError(err instanceof Error ? err.message : 'Error subiendo imagen');
    } finally {
      setAssetBusy(false);
    }
  };

  const handleUploadMusic = async (file: File | undefined) => {
    if (!file) return;
    setAssetBusy(true);
    setAssetError(null);
    try {
      const { url, storagePath } = await uploadPublicAsset('music', file);
      setValue('musicSettings.audioUrl', url);
      await saveEventSettings({
        musicSettings: {
          ...watch('musicSettings'),
          audioUrl: url,
          storagePath,
        },
      });
    } catch (err) {
      setAssetError(err instanceof Error ? err.message : 'Error subiendo audio');
    } finally {
      setAssetBusy(false);
    }
  };

  return (
    <AdminLayout
      title="Configuración del Evento"
      subtitle="Personaliza los textos oficiales, galería de Isabel, música y límites del álbum"
    >
      <MediaStorageBanner />

      {assetError && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          {assetError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Datos principales */}
        <section className="rounded-2xl border border-[#EAD1DC] bg-white p-6 shadow-xs space-y-4">
          <h2 className="font-serif-elegant text-xl font-semibold text-[#49333D]">
            Datos generales de la celebración
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Nombre de la cumpleañera
              </label>
              <input
                {...register('birthdayName')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
              {errors.birthdayName && (
                <p className="mt-1 text-xs text-[#C2185B]">{errors.birthdayName.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Título de celebración
              </label>
              <input
                {...register('celebrationTitle')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Fecha ISO (YYYY-MM-DD para cuenta regresiva)
              </label>
              <input
                {...register('eventDateISO')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Hora 24h (HH:mm)
              </label>
              <input
                {...register('eventTime24')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Fecha visible
              </label>
              <input
                {...register('eventDateDisplay')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Hora visible
              </label>
              <input
                {...register('eventTimeDisplay')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Nombre del local
              </label>
              <input
                {...register('venueName')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Dirección completa
              </label>
              <input
                {...register('address')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Enlace universal Google Maps
              </label>
              <input
                {...register('mapsUniversalUrl')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                URL iframe Google Maps
              </label>
              <input
                {...register('mapsEmbedUrl')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Código de vestimenta
              </label>
              <input
                {...register('dressCode')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Máximo acompañantes por invitado
              </label>
              <input
                type="number"
                {...register('maxCompanionsPerGuest')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Mensaje principal
              </label>
              <textarea
                rows={2}
                {...register('invitationMessage')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Mensaje final y URL de producción (QR)
              </label>
              <input
                {...register('closingMessage')}
                placeholder="¡Te esperamos!"
                className="mb-2 w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2 text-sm"
              />
              <input
                {...register('productionUrl')}
                placeholder="https://isabel-xv.vercel.app"
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        {/* Límites multimedia y música */}
        <section className="rounded-2xl border border-[#EAD1DC] bg-white p-6 shadow-xs space-y-4">
          <h2 className="font-serif-elegant text-xl font-semibold text-[#49333D]">
            Límites del álbum y música
          </h2>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Máx. foto (MB)
              </label>
              <input
                type="number"
                {...register('mediaLimits.maxPhotoSizeMB')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Máx. video (MB)
              </label>
              <input
                type="number"
                {...register('mediaLimits.maxVideoSizeMB')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Duración video (seg)
              </label>
              <input
                type="number"
                {...register('mediaLimits.maxVideoDurationSeconds')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Archivos por envío
              </label>
              <input
                type="number"
                {...register('mediaLimits.maxFilesPerSubmission')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              {...register('mediaLimits.allowGuestDownloads')}
              className="accent-[#C2185B]"
            />
            Permitir que los invitados descarguen recuerdos aprobados del álbum
          </label>

          <div className="grid gap-4 border-t border-[#EAD1DC]/60 pt-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                Título de la música
              </label>
              <input
                {...register('musicSettings.title')}
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#49333D]">
                URL de audio autorizado
              </label>
              <input
                {...register('musicSettings.audioUrl')}
                placeholder="https://... o sube un MP3 abajo"
                className="w-full rounded-xl border border-[#EAD1DC] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#EC78A9] bg-[#FCE4EC]/50 px-4 py-2 text-xs font-semibold text-[#C2185B]">
              <Music className="h-4 w-4" />
              Subir archivo MP3/M4A autorizado
              <input
                type="file"
                accept="audio/mpeg,audio/mp4,audio/wav"
                className="sr-only"
                disabled={assetBusy}
                onChange={(e) => {
                  void handleUploadMusic(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </section>

        {saveError && (
          <div className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {saveError}
          </div>
        )}
        {savedBanner && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            Configuración guardada y sincronizada en tiempo real.
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] px-7 py-3 text-sm font-semibold text-white shadow-md hover:brightness-105 disabled:opacity-60"
        >
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Guardar configuración
        </button>
      </form>

      {/* Imagen de referencia y Galería personal de Isabel */}
      <section className="rounded-2xl border border-[#EAD1DC] bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-elegant text-xl font-semibold text-[#49333D]">
              Galería personal de {settings.birthdayName} e imagen de tarjeta
            </h2>
            <p className="text-xs text-[#49333D]/70">
              Administra las fotografías oficiales que aparecen en la invitación pública.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#EAD1DC] px-4 py-2 text-xs font-semibold text-[#49333D] hover:bg-[#FCE4EC]/40">
            <Upload className="h-3.5 w-3.5 text-[#C2185B]" />
            Subir imagen de invitación gráfica
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={assetBusy}
              onChange={(e) => {
                void handleUploadReferenceImage(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-[#EAD1DC] bg-[#FCE4EC]/25 p-4">
          <input
            type="text"
            value={photoCaption}
            onChange={(e) => setPhotoCaption(e.target.value)}
            placeholder="Descripción breve de la foto (opcional)"
            className="flex-1 min-w-[200px] rounded-xl border border-[#EAD1DC] bg-white px-3.5 py-2 text-sm"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#C2185B] px-5 py-2.5 text-xs font-semibold text-white">
            <ImagePlus className="h-4 w-4" />
            Agregar foto personal
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={assetBusy}
              onChange={(e) => {
                void handleUploadPersonalPhoto(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </label>
        </div>

        {settings.personalPhotos.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {settings.personalPhotos.map((photo) => (
              <div
                key={photo.id}
                className="relative overflow-hidden rounded-xl border border-[#EAD1DC]"
              >
                <img
                  src={photo.url}
                  alt={photo.caption || 'Foto personal de Isabel'}
                  className="aspect-square w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => void handleRemovePersonalPhoto(photo)}
                  className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-rose-600 shadow-xs"
                  aria-label="Eliminar foto personal"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}
