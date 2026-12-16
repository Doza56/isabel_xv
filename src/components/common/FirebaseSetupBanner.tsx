import { AlertCircle, CloudUpload } from 'lucide-react';
import { isFirebaseConfigured, isMediaStorageConfigured } from '@/firebase/client';

export function FirebaseSetupBanner({ context }: { context?: string }) {
  if (isFirebaseConfigured) return null;

  return (
    <div
      role="alert"
      className="rounded-2xl border border-[#D8B77A]/60 bg-[#FCE4EC]/70 p-4 text-left text-xs sm:text-sm text-[#49333D]"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C2185B]" />
        <div>
          <p className="font-semibold text-[#C2185B]">
            Conexión con Firebase pendiente de configuración
          </p>
          <p className="mt-1 leading-relaxed text-[#49333D]/85">
            {context ??
              'Para guardar y consultar datos reales en la nube, agrega tus credenciales de Firebase en el archivo .env.local (consulta docs/FIREBASE_SETUP.md).'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function MediaStorageBanner() {
  if (!isFirebaseConfigured || isMediaStorageConfigured) return null;

  return (
    <div
      role="alert"
      className="rounded-2xl border border-[#D8B77A]/60 bg-[#FCE4EC]/70 p-4 text-left text-xs sm:text-sm text-[#49333D]"
    >
      <div className="flex items-start gap-2.5">
        <CloudUpload className="mt-0.5 h-4 w-4 shrink-0 text-[#C2185B]" />
        <div>
          <p className="font-semibold text-[#C2185B]">
            Almacenamiento gratuito de fotos/videos pendiente (Cloudinary)
          </p>
          <p className="mt-1 leading-relaxed text-[#49333D]/85">
            Firebase Spark cubre la base de datos y autenticación sin costo. Para subir fotos y
            videos gratis sin tarjeta, crea una cuenta gratuita en Cloudinary y agrega{' '}
            <code className="rounded bg-white px-1">VITE_CLOUDINARY_CLOUD_NAME</code> y{' '}
            <code className="rounded bg-white px-1">VITE_CLOUDINARY_UPLOAD_PRESET</code> en{' '}
            <code className="rounded bg-white px-1">.env.local</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
