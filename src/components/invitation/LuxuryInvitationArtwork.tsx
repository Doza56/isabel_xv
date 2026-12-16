import { motion } from 'motion/react';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

/**
 * Corona ornamental fina en dorado champagne y rosa blush.
 */
export function LuxuryCrownCrest({ className = 'w-14 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 64" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="champagneGold" x1="12" y1="12" x2="84" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E9D3A6" />
          <stop offset="50%" stopColor="#C8A25A" />
          <stop offset="100%" stopColor="#E4C78D" />
        </linearGradient>
        <linearGradient id="blushGem" x1="48" y1="24" x2="48" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBE5EE" />
          <stop offset="100%" stopColor="#EC78A9" />
        </linearGradient>
      </defs>

      {/* Destello superior */}
      <path d="M48 6L50 11L55 13L50 15L48 20L46 15L41 13L46 11L48 6Z" fill="#D8B77A" opacity="0.8" />

      {/* Arcos principales de la corona */}
      <path
        d="M18 46L12 24L29 34L48 16L67 34L84 24L78 46H18Z"
        fill="url(#blushGem)"
        fillOpacity="0.28"
        stroke="url(#champagneGold)"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M21 46C28 38 38 32 48 26C58 32 68 38 75 46"
        stroke="url(#champagneGold)"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.75"
      />

      {/* Perlas y gemas */}
      <circle cx="12" cy="22" r="2.3" fill="#E9D3A6" stroke="#C8A25A" strokeWidth="0.8" />
      <circle cx="48" cy="14" r="2.8" fill="#FCE4EC" stroke="#C8A25A" strokeWidth="1" />
      <circle cx="84" cy="22" r="2.3" fill="#E9D3A6" stroke="#C8A25A" strokeWidth="0.8" />
      <circle cx="29" cy="34" r="1.8" fill="#D8B77A" />
      <circle cx="67" cy="34" r="1.8" fill="#D8B77A" />
      <path d="M48 28L51.5 34L48 40L44.5 34L48 28Z" fill="#F8BBD0" stroke="#C8A25A" strokeWidth="0.9" />

      {/* Base */}
      <path d="M16 50.5H80" stroke="url(#champagneGold)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M24 54.5H72" stroke="url(#champagneGold)" strokeWidth="0.9" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

/**
 * Ramo editorial en acuarela con rosas pastel, flores lilas y follaje orgánico.
 */
export function LuxuryWatercolorBouquet({
  className = 'w-64 h-64',
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      aria-hidden="true"
      className={`${className} ${flip ? 'scale-x-[-1] scale-y-[-1]' : ''}`}
    >
      <defs>
        <radialGradient id="roseOuter" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFF5F8" />
          <stop offset="55%" stopColor="#F8C8DA" />
          <stop offset="100%" stopColor="#E69AB8" stopOpacity="0.85" />
        </radialGradient>
        <radialGradient id="roseHeart" cx="45%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#F7B3CD" />
          <stop offset="65%" stopColor="#DE7EA5" />
          <stop offset="100%" stopColor="#C2185B" stopOpacity="0.72" />
        </radialGradient>
        <radialGradient id="lilacWash" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#F6ECF9" />
          <stop offset="60%" stopColor="#DEC2E8" />
          <stop offset="100%" stopColor="#C8A2D6" stopOpacity="0.75" />
        </radialGradient>
        <linearGradient id="leafSage" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E3EAE1" />
          <stop offset="100%" stopColor="#BAC8BA" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="leafDusty" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F2DFEA" />
          <stop offset="100%" stopColor="#D7B5C9" stopOpacity="0.8" />
        </linearGradient>
      </defs>

      {/* Velos suaves de acuarela de fondo */}
      <ellipse cx="105" cy="108" rx="86" ry="74" fill="#FCE4EC" opacity="0.52" />
      <ellipse cx="176" cy="84" rx="58" ry="48" fill="#EFE0F4" opacity="0.45" />
      <ellipse cx="82" cy="176" rx="54" ry="46" fill="#F8D8E6" opacity="0.45" />

      {/* Ramas doradas finas */}
      <path d="M24 22C78 64 134 118 232 108" stroke="#D8B77A" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
      <path d="M36 42C62 114 96 178 106 254" stroke="#D8B77A" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
      <path d="M124 88C168 62 212 48 258 58" stroke="#D8B77A" strokeWidth="0.9" strokeLinecap="round" opacity="0.55" />

      {/* Hojas de eucalipto / acuarela */}
      <ellipse cx="182" cy="48" rx="28" ry="11" transform="rotate(-18 182 48)" fill="url(#leafSage)" />
      <ellipse cx="226" cy="76" rx="24" ry="9" transform="rotate(14 226 76)" fill="url(#leafSage)" />
      <ellipse cx="244" cy="110" rx="20" ry="8" transform="rotate(28 244 110)" fill="url(#leafDusty)" />
      <ellipse cx="52" cy="186" rx="26" ry="10" transform="rotate(-62 52 186)" fill="url(#leafSage)" />
      <ellipse cx="82" cy="224" rx="22" ry="9" transform="rotate(-78 82 224)" fill="url(#leafSage)" />
      <ellipse cx="118" cy="212" rx="22" ry="8" transform="rotate(-38 118 212)" fill="url(#leafDusty)" />

      {/* Flor lila superior derecha */}
      <g transform="translate(178 78)">
        <ellipse cx="0" cy="-18" rx="13" ry="18" fill="url(#lilacWash)" opacity="0.9" />
        <ellipse cx="17" cy="-5" rx="13" ry="17" transform="rotate(68 17 -5)" fill="url(#lilacWash)" opacity="0.88" />
        <ellipse cx="11" cy="15" rx="12" ry="17" transform="rotate(142 11 15)" fill="url(#lilacWash)" opacity="0.86" />
        <ellipse cx="-12" cy="14" rx="12" ry="17" transform="rotate(-142 -12 14)" fill="url(#lilacWash)" opacity="0.86" />
        <ellipse cx="-17" cy="-5" rx="13" ry="17" transform="rotate(-68 -17 -5)" fill="url(#lilacWash)" opacity="0.9" />
        <circle cx="0" cy="0" r="6" fill="#D8B77A" opacity="0.85" />
        <circle cx="0" cy="0" r="2.6" fill="#FFFDF9" />
      </g>

      {/* Flor lila inferior izquierda */}
      <g transform="translate(76 176) scale(0.84)">
        <ellipse cx="0" cy="-18" rx="13" ry="18" fill="url(#lilacWash)" opacity="0.9" />
        <ellipse cx="17" cy="-5" rx="13" ry="17" transform="rotate(68 17 -5)" fill="url(#lilacWash)" opacity="0.88" />
        <ellipse cx="11" cy="15" rx="12" ry="17" transform="rotate(142 11 15)" fill="url(#lilacWash)" opacity="0.86" />
        <ellipse cx="-12" cy="14" rx="12" ry="17" transform="rotate(-142 -12 14)" fill="url(#lilacWash)" opacity="0.86" />
        <ellipse cx="-17" cy="-5" rx="13" ry="17" transform="rotate(-68 -17 -5)" fill="url(#lilacWash)" opacity="0.9" />
        <circle cx="0" cy="0" r="5.5" fill="#D8B77A" opacity="0.85" />
      </g>

      {/* Rosa principal en acuarela (capas orgánicas) */}
      <g transform="translate(100 100)">
        <path
          d="M-46 -10C-54 -36 -28 -58 2 -52C30 -48 56 -28 52 4C48 34 24 54 -8 50C-36 46 -50 18 -46 -10Z"
          fill="url(#roseOuter)"
          opacity="0.92"
        />
        <path
          d="M-34 -18C-24 -40 12 -44 32 -24C44 -10 38 22 14 34C-12 44 -38 24 -34 -18Z"
          fill="#F9C5D9"
          opacity="0.82"
        />
        <path
          d="M-24 6C-28 -16 -6 -32 16 -24C34 -16 32 12 14 24C-4 32 -22 22 -24 6Z"
          fill="url(#roseHeart)"
          opacity="0.72"
        />
        <path
          d="M-12 -2C-10 -15 8 -18 16 -8C22 2 12 16 -2 13C-10 11 -14 5 -12 -2Z"
          fill="#C2185B"
          opacity="0.45"
        />
        {/* Nervaduras sutiles de pétalos */}
        <path d="M-28 -8C-14 -18 6 -16 18 -4" stroke="#FFFDF9" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
        <path d="M-16 18C-2 24 16 18 24 6" stroke="#FFFDF9" strokeWidth="1.1" strokeLinecap="round" opacity="0.55" />
      </g>

      {/* Capullo rosado lateral */}
      <g transform="translate(148 148) rotate(28)">
        <ellipse cx="0" cy="0" rx="22" ry="18" fill="url(#roseOuter)" />
        <path d="M-12 -4C-4 -14 10 -12 14 0C16 10 4 14 -6 10C-12 8 -15 1 -12 -4Z" fill="url(#roseHeart)" opacity="0.75" />
      </g>

      {/* Pequeñas flores blancas/marfil y destellos dorados */}
      <circle cx="208" cy="118" r="8" fill="#FFFDF9" stroke="#EAD1DC" strokeWidth="1" />
      <circle cx="208" cy="118" r="2.5" fill="#D8B77A" />
      <circle cx="132" cy="46" r="6.5" fill="#FFFDF9" stroke="#EAD1DC" strokeWidth="1" />
      <circle cx="132" cy="46" r="2" fill="#D8B77A" />
      <circle cx="52" cy="128" r="6" fill="#FFFDF9" stroke="#EAD1DC" strokeWidth="1" />
      <circle cx="52" cy="128" r="2" fill="#D8B77A" />

      <circle cx="242" cy="46" r="2.4" fill="#D8B77A" opacity="0.75" />
      <circle cx="268" cy="92" r="2" fill="#D8B77A" opacity="0.65" />
      <circle cx="104" cy="242" r="2.3" fill="#D8B77A" opacity="0.75" />
      <circle cx="152" cy="196" r="1.8" fill="#EC78A9" opacity="0.55" />
    </svg>
  );
}

/**
 * Mariposa delicada en tono blush y champagne dorado con movimiento suave.
 */
export function LuxuryButterfly({
  className = 'w-11 h-10',
  delay = 0,
  variant = 'rose',
}: {
  className?: string;
  delay?: number;
  variant?: 'rose' | 'lilac';
}) {
  const reduced = useReducedMotionSafe();
  const topWing = variant === 'lilac' ? '#E4CEED' : '#FAD2E1';
  const bottomWing = variant === 'lilac' ? '#F5ECFA' : '#FCE9F0';

  return (
    <motion.svg
      viewBox="0 0 72 60"
      fill="none"
      aria-hidden="true"
      className={className}
      animate={
        reduced
          ? undefined
          : {
              y: [0, -6, 0],
              rotate: [-3, 3, -3],
              scaleX: [1, 0.9, 1],
            }
      }
      transition={{
        duration: 4.4,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      {/* Alas superiores */}
      <path
        d="M35 30C25 8 5 7 7 25C9 36 25 35 35 30Z"
        fill={topWing}
        fillOpacity="0.92"
        stroke="#D8B77A"
        strokeWidth="1.15"
      />
      <path
        d="M37 30C47 8 67 7 65 25C63 36 47 35 37 30Z"
        fill={topWing}
        fillOpacity="0.92"
        stroke="#D8B77A"
        strokeWidth="1.15"
      />
      {/* Detalles internos de alas */}
      <path d="M16 20C21 20 26 24 31 28" stroke="#FFFFFF" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
      <path d="M56 20C51 20 46 24 41 28" stroke="#FFFFFF" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />

      {/* Alas inferiores */}
      <path
        d="M35 32C26 36 14 48 21 52C28 56 34 43 35 32Z"
        fill={bottomWing}
        fillOpacity="0.92"
        stroke="#D8B77A"
        strokeWidth="1"
      />
      <path
        d="M37 32C46 36 58 48 51 52C44 56 38 43 37 32Z"
        fill={bottomWing}
        fillOpacity="0.92"
        stroke="#D8B77A"
        strokeWidth="1"
      />

      {/* Cuerpo dorado */}
      <path d="M36 19V44" stroke="#6E525E" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M36 20C33 14 30 12 27 11" stroke="#C8A25A" strokeWidth="1" strokeLinecap="round" />
      <path d="M36 20C39 14 42 12 45 11" stroke="#C8A25A" strokeWidth="1" strokeLinecap="round" />
      <circle cx="27" cy="11" r="1.1" fill="#D8B77A" />
      <circle cx="45" cy="11" r="1.1" fill="#D8B77A" />
    </motion.svg>
  );
}

/**
 * Separador floral y dorado de estilo editorial.
 */
export function LuxuryFloralDivider({ className = 'my-6' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-14 sm:w-28 bg-gradient-to-r from-transparent via-[#D8B77A]/80 to-[#D8B77A]" />
      <svg viewBox="0 0 44 20" className="h-5 w-11" fill="none">
        <path d="M4 10H15M29 10H40" stroke="#D8B77A" strokeWidth="1" strokeLinecap="round" />
        <ellipse cx="22" cy="10" rx="4.5" ry="4.5" fill="#FCE4EC" stroke="#D8B77A" strokeWidth="1" />
        <circle cx="22" cy="10" r="1.8" fill="#C2185B" opacity="0.7" />
        <circle cx="15" cy="10" r="1.5" fill="#D8B77A" />
        <circle cx="29" cy="10" r="1.5" fill="#D8B77A" />
      </svg>
      <span className="h-px w-14 sm:w-28 bg-gradient-to-l from-transparent via-[#D8B77A]/80 to-[#D8B77A]" />
    </div>
  );
}

/**
 * Ilustración delicada de vestido de gala de quinceañera en tul rosa blush y detalles champagne.
 */
export function LuxuryGalaGownIllustration({ className = 'w-28 h-36' }: { className?: string }) {
  return (
    <svg viewBox="0 0 150 185" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="luxuryGownSkirt" x1="75" y1="74" x2="75" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EC78A9" stopOpacity="0.58" />
          <stop offset="45%" stopColor="#F8C8DA" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#FFF5F8" />
        </linearGradient>
        <linearGradient id="luxuryBodice" x1="75" y1="36" x2="75" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8BBD0" />
          <stop offset="100%" stopColor="#EC78A9" stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {/* Halo marfil suave */}
      <ellipse cx="75" cy="112" rx="56" ry="62" fill="#FCE4EC" opacity="0.45" />

      {/* Maniquí / tirantes finos dorados */}
      <path d="M62 24C62 18 68 14 75 14C82 14 88 18 88 24" stroke="#D8B77A" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M62 38L58 28M88 38L92 28" stroke="#D8B77A" strokeWidth="1.2" strokeLinecap="round" />

      {/* Corsé con escote corazón */}
      <path
        d="M58 40C62 36 69 37 75 43C81 37 88 36 92 40L86 73H64L58 40Z"
        fill="url(#luxuryBodice)"
        stroke="#C2185B"
        strokeOpacity="0.55"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Cinturón champagne */}
      <path d="M63 73H87" stroke="#C8A25A" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="75" cy="73" r="2.2" fill="#FFFDF9" stroke="#C8A25A" strokeWidth="0.9" />

      {/* Falda amplia de tul en capas */}
      <path
        d="M64 74C46 98 22 132 16 158C44 170 106 170 134 158C128 132 104 98 86 74H64Z"
        fill="url(#luxuryGownSkirt)"
        stroke="#D8B77A"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Pliegues delicados del tul */}
      <path d="M69 75C60 106 46 138 38 162" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      <path d="M75 75V165" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
      <path d="M81 75C90 106 104 138 112 162" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />

      {/* Pequeñas flores/destellos bordados en la falda */}
      <circle cx="52" cy="126" r="1.8" fill="#D8B77A" opacity="0.85" />
      <circle cx="74" cy="138" r="2" fill="#D8B77A" opacity="0.85" />
      <circle cx="96" cy="122" r="1.8" fill="#D8B77A" opacity="0.85" />
      <circle cx="64" cy="108" r="1.4" fill="#FFFDF9" />
      <circle cx="88" cy="104" r="1.4" fill="#FFFDF9" />
    </svg>
  );
}
