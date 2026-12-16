import type { EventSettings } from '@/types';

/**
 * Configuración oficial centralizada para los XV años de Isabel.
 * Estos valores actúan como fuente inicial y respaldo inmediato cuando
 * aún no se han personalizado ajustes desde Firestore (`/admin/configuracion`).
 */
export const DEFAULT_EVENT_SETTINGS: EventSettings = {
  eventName: 'Isabel XV — Una noche para recordar',
  birthdayName: 'Isabel',
  celebrationTitle: 'Mis XV años',
  eventDateISO: '2026-12-22',
  eventTime24: '16:00',
  eventDateDisplay: 'Martes 22 de diciembre de 2026',
  eventTimeDisplay: '04:00 PM',
  timezone: 'America/Lima',
  venueName: 'Finca Viviana',
  address: 'Prolongación Trujillo #1501, El Tambo - Huancayo, Perú',
  mapsUniversalUrl: 'https://maps.app.goo.gl/xKWrA7gRjVJRK2FM6',
  mapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d29315.065484924366!2d-75.21278908149384!3d-12.061907850933826!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x910e962abadfe957%3A0xd44bc65af67ec03f!2sProl.%20Trujillo%201501%2C%20Huancayo%2012007!5e1!3m2!1ses!2spe!4v1797444218022!5m2!1ses!2spe',
  dressCode: 'Formal',
  dressCodeSubtitle: 'Una noche para brillar',
  invitationMessage: 'Te invito a celebrar mis quince años junto a mis seres queridos',
  closingMessage: '¡Te esperamos!',
  maxCompanionsPerGuest: 5,
  referenceInvitationImageUrl: '',
  personalPhotos: [],
  mediaLimits: {
    maxPhotoSizeMB: 12,
    maxVideoSizeMB: 80,
    maxVideoDurationSeconds: 90,
    maxFilesPerSubmission: 8,
    allowGuestDownloads: true,
  },
  musicSettings: {
    enabled: true,
    title: 'A Thousand Years',
    artistOrNote: 'Melodía especial de la celebración',
    audioUrl: import.meta.env.VITE_DEFAULT_MUSIC_URL || '/music/a-thousand-years.mp3',
  },
  productionUrl: import.meta.env.VITE_PRODUCTION_URL || '',
};

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/quicktime',
] as const;

export const ALLOWED_MEDIA_MIME_TYPES = [
  ...ALLOWED_IMAGE_MIME_TYPES,
  ...ALLOWED_VIDEO_MIME_TYPES,
] as const;

/**
 * Devuelve la URL definitiva de producción configurada para el Código QR,
 * evitando emitir un QR final con localhost salvo que el usuario lo esté probando localmente.
 */
export function resolveProductionAlbumUrl(productionUrl?: string): {
  url: string;
  isConfiguredProductionUrl: boolean;
} {
  const configured = (productionUrl || import.meta.env.VITE_PRODUCTION_URL || '').trim();
  if (configured) {
    const cleanBase = configured.replace(/\/+$/, '');
    return {
      url: `${cleanBase}/album`,
      isConfiguredProductionUrl: true,
    };
  }

  if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    const isLocal =
      origin.includes('localhost') ||
      origin.includes('127.0.0.1') ||
      origin.includes('192.168.');
    return {
      url: `${origin}/album`,
      isConfiguredProductionUrl: !isLocal,
    };
  }

  return {
    url: '',
    isConfiguredProductionUrl: false,
  };
}
