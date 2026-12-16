import { z } from 'zod';

const SUSPICIOUS_URL_OR_HTML_REGEX = /(https?:\/\/|www\.|<script|<\/script|javascript:)/i;

export function createRsvpSchema(maxCompanions: number) {
  return z
    .object({
      fullName: z
        .string()
        .trim()
        .min(3, 'Por favor ingresa tu nombre y apellido.')
        .max(90, 'El nombre no puede superar los 90 caracteres.')
        .refine(
          (val) => !SUSPICIOUS_URL_OR_HTML_REGEX.test(val),
          'El nombre contiene caracteres no permitidos.'
        ),
      attendance: z.enum(['yes', 'no'], {
        required_error: 'Selecciona si podrás asistir.',
      }),
      companions: z.coerce
        .number({ invalid_type_error: 'Ingresa un número válido.' })
        .int('Debe ser un número entero.')
        .min(0, 'No se permiten cantidades negativas.')
        .max(
          maxCompanions,
          `El máximo permitido es de ${maxCompanions} acompañantes.`
        )
        .optional()
        .default(0),
      comment: z
        .string()
        .trim()
        .max(280, 'El comentario no debe superar los 280 caracteres.')
        .refine(
          (val) => !SUSPICIOUS_URL_OR_HTML_REGEX.test(val),
          'Por seguridad, no incluyas enlaces ni código HTML.'
        )
        .optional()
        .default(''),
      website: z.string().max(0, 'Validación antispam fallida.').optional().default(''),
    })
    .transform((data) => ({
      ...data,
      companions: data.attendance === 'no' ? 0 : data.companions,
    }));
}

export const wishSchema = z.object({
  guestName: z
    .string()
    .trim()
    .min(2, 'Ingresa tu nombre.')
    .max(70, 'El nombre no debe superar los 70 caracteres.')
    .refine(
      (val) => !SUSPICIOUS_URL_OR_HTML_REGEX.test(val),
      'Por seguridad, no incluyas enlaces en tu nombre.'
    ),
  message: z
    .string()
    .trim()
    .min(6, 'Escribe un mensaje de al menos 6 caracteres para Isabel.')
    .max(420, 'El mensaje no puede superar los 420 caracteres.')
    .refine(
      (val) => !SUSPICIOUS_URL_OR_HTML_REGEX.test(val),
      'Por seguridad, no incluyas enlaces ni etiquetas HTML.'
    ),
  website: z.string().max(0, 'Validación antispam fallida.').optional().default(''),
});

export const mediaSubmissionMetaSchema = z.object({
  guestName: z
    .string()
    .trim()
    .min(2, 'Ingresa tu nombre para identificar tus recuerdos.')
    .max(70, 'El nombre no debe superar los 70 caracteres.')
    .refine(
      (val) => !SUSPICIOUS_URL_OR_HTML_REGEX.test(val),
      'El nombre contiene texto no permitido.'
    ),
  description: z
    .string()
    .trim()
    .max(240, 'La nota no puede superar los 240 caracteres.')
    .refine(
      (val) => !SUSPICIOUS_URL_OR_HTML_REGEX.test(val),
      'Por seguridad, no incluyas enlaces ni HTML.'
    )
    .optional()
    .default(''),
  website: z.string().max(0, 'Validación antispam fallida.').optional().default(''),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Ingresa un correo electrónico válido.'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
});

export const eventSettingsSchema = z.object({
  birthdayName: z.string().trim().min(2, 'Nombre requerido').max(50),
  celebrationTitle: z.string().trim().min(2, 'Título requerido').max(60),
  eventDateISO: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato YYYY-MM-DD'),
  eventTime24: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:mm'),
  eventDateDisplay: z.string().trim().min(4).max(80),
  eventTimeDisplay: z.string().trim().min(3).max(40),
  venueName: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(160),
  mapsUniversalUrl: z.string().trim().url('URL de Google Maps inválida'),
  mapsEmbedUrl: z.string().trim().url('URL de mapa embebido inválida'),
  dressCode: z.string().trim().min(2).max(50),
  dressCodeSubtitle: z.string().trim().min(2).max(80),
  invitationMessage: z.string().trim().min(8).max(260),
  closingMessage: z.string().trim().min(2).max(120),
  maxCompanionsPerGuest: z.coerce.number().int().min(0).max(20),
  productionUrl: z
    .string()
    .trim()
    .refine((val) => val === '' || /^https?:\/\/.+/.test(val), 'URL inválida')
    .optional()
    .default(''),
  mediaLimits: z.object({
    maxPhotoSizeMB: z.coerce.number().min(1).max(30),
    maxVideoSizeMB: z.coerce.number().min(5).max(250),
    maxVideoDurationSeconds: z.coerce.number().min(10).max(300),
    maxFilesPerSubmission: z.coerce.number().int().min(1).max(20),
    allowGuestDownloads: z.boolean(),
  }),
  musicSettings: z.object({
    enabled: z.boolean(),
    title: z.string().trim().min(2).max(80),
    artistOrNote: z.string().trim().max(100),
    audioUrl: z.string().trim(),
  }),
});
