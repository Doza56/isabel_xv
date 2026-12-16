import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Heart, Lock, Shield } from 'lucide-react';
import { PrivacyPolicyModal } from '@/components/common/PrivacyPolicyModal';
import { useEventSettings } from '@/hooks/useEventSettings';

export function SiteFooter() {
  const { settings } = useEventSettings();
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <footer className="border-t border-[#EAD1DC] bg-gradient-to-b from-white to-[#FCE4EC]/50 py-10 px-4">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-5 text-center">
        <p className="font-script text-4xl text-[#C2185B]">{settings.birthdayName} XV</p>
        <p className="font-serif-elegant text-lg text-[#49333D]">
          {settings.closingMessage} · {settings.venueName}
        </p>

        <nav
          aria-label="Enlaces del pie de página"
          className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-[#49333D]/80"
        >
          <Link to="/" className="inline-flex items-center gap-1.5 hover:text-[#C2185B]">
            <Heart className="h-3.5 w-3.5 text-[#EC78A9]" />
            Invitación
          </Link>
          <Link to="/album" className="inline-flex items-center gap-1.5 hover:text-[#C2185B]">
            <Camera className="h-3.5 w-3.5 text-[#EC78A9]" />
            Álbum colaborativo
          </Link>
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="inline-flex items-center gap-1.5 hover:text-[#C2185B]"
          >
            <Shield className="h-3.5 w-3.5 text-[#EC78A9]" />
            Privacidad
          </button>
          <Link to="/admin" className="inline-flex items-center gap-1.5 hover:text-[#C2185B]">
            <Lock className="h-3.5 w-3.5 text-[#D8B77A]" />
            Administración
          </Link>
        </nav>

        <p className="text-[11px] text-[#49333D]/55">
          {settings.eventDateDisplay} · {settings.address}
        </p>
      </div>

      <PrivacyPolicyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </footer>
  );
}
