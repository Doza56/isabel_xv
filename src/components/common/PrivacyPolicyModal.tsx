import { ShieldCheck, X } from 'lucide-react';

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({ open, onClose }: PrivacyPolicyModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#49333D]/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-title"
    >
      <div className="relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#EAD1DC] bg-white p-6 sm:p-8 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-[#49333D]/70 hover:bg-[#FCE4EC] hover:text-[#C2185B]"
          aria-label="Cerrar aviso de privacidad"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5 text-[#C2185B]">
          <ShieldCheck className="h-6 w-6" />
          <h2 id="privacy-title" className="font-serif-elegant text-2xl font-semibold text-[#49333D]">
            Privacidad y Uso de Recuerdos
          </h2>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#49333D]/85">
          <p>
            Esta aplicación ha sido creada exclusivamente para celebrar los XV años de Isabel y
            conservar los recuerdos compartidos por familiares y amigos.
          </p>
          <p>
            <strong>1. Confirmación de asistencia:</strong> Tu nombre, asistencia, número de
            acompañantes y comentarios solo son visibles para Isabel y los administradores del
            evento con fines de organización.
          </p>
          <p>
            <strong>2. Libro de deseos y álbum colaborativo:</strong> Todos los mensajes,
            fotografías y videos enviados permanecen en estado privado de revisión hasta que Isabel
            o un administrador los aprueba para mostrarse en la celebración.
          </p>
          <p>
            <strong>3. Eliminación de contenido:</strong> Si deseas modificar tu confirmación o
            retirar una fotografía o mensaje enviado, puedes solicitarlo directamente a la familia
            para su eliminación inmediata.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#C2185B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a3134b]"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
