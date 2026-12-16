import { motion } from 'motion/react';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

export function ElegantCrownIcon({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" fill="none" aria-hidden="true" className={className}>
      <path
        d="M10 36L6 16L20 26L32 10L44 26L58 16L54 36H10Z"
        fill="url(#crownPink)"
        stroke="#D8B77A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M12 41H52" stroke="#D8B77A" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="8" r="2.5" fill="#D8B77A" />
      <circle cx="6" cy="14" r="2" fill="#EC78A9" />
      <circle cx="58" cy="14" r="2" fill="#EC78A9" />
      <circle cx="32" cy="27" r="2.5" fill="#FFFFFF" opacity="0.85" />
      <defs>
        <linearGradient id="crownPink" x1="6" y1="10" x2="58" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FCE4EC" />
          <stop offset="0.5" stopColor="#F8BBD0" />
          <stop offset="1" stopColor="#EC78A9" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function WatercolorRoseCluster({
  className = 'w-44 h-44',
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      className={`${className} ${flip ? '-scale-x-100' : ''}`}
    >
      <ellipse cx="64" cy="140" rx="34" ry="14" transform="rotate(-32 64 140)" fill="#EAD1DC" opacity="0.65" />
      <ellipse cx="145" cy="70" rx="30" ry="12" transform="rotate(24 145 70)" fill="#EAD1DC" opacity="0.55" />
      <ellipse cx="152" cy="148" rx="28" ry="12" transform="rotate(-14 152 148)" fill="#D8B77A" opacity="0.22" />

      <circle cx="105" cy="105" r="46" fill="#FCE4EC" opacity="0.9" />
      <circle cx="86" cy="96" r="34" fill="#F8BBD0" opacity="0.72" />
      <circle cx="122" cy="98" r="32" fill="#F8BBD0" opacity="0.7" />
      <circle cx="104" cy="122" r="32" fill="#F8BBD0" opacity="0.65" />

      <circle cx="104" cy="104" r="24" fill="#EC78A9" opacity="0.45" />
      <path
        d="M88 102C88 92 98 86 108 90C118 94 120 107 111 114C102 121 88 113 88 102Z"
        fill="#EC78A9"
        opacity="0.55"
      />
      <path
        d="M96 101C98 95 107 94 111 100C114 106 108 112 101 110C96 109 94 105 96 101Z"
        fill="#C2185B"
        opacity="0.42"
      />

      <circle cx="156" cy="112" r="20" fill="#FCE4EC" opacity="0.88" />
      <circle cx="156" cy="112" r="12" fill="#F8BBD0" opacity="0.85" />
      <circle cx="156" cy="112" r="6" fill="#EC78A9" opacity="0.65" />

      <circle cx="62" cy="72" r="16" fill="#FCE4EC" opacity="0.85" />
      <circle cx="62" cy="72" r="9" fill="#EC78A9" opacity="0.48" />

      <circle cx="136" cy="54" r="2.5" fill="#D8B77A" opacity="0.7" />
      <circle cx="48" cy="118" r="2" fill="#D8B77A" opacity="0.65" />
      <circle cx="176" cy="142" r="2" fill="#D8B77A" opacity="0.65" />
    </svg>
  );
}

export function ButterflyAccent({ className = 'w-10 h-10' }: { className?: string }) {
  const reduced = useReducedMotionSafe();

  return (
    <motion.svg
      viewBox="0 0 64 56"
      fill="none"
      aria-hidden="true"
      className={className}
      animate={
        reduced
          ? undefined
          : {
              y: [0, -5, 0],
              rotate: [-2, 3, -2],
            }
      }
      transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M31 28C22 10 4 8 6 24C8 34 22 33 31 28Z"
        fill="#F8BBD0"
        stroke="#D8B77A"
        strokeWidth="1.2"
        opacity="0.9"
      />
      <path
        d="M33 28C42 10 60 8 58 24C56 34 42 33 33 28Z"
        fill="#F8BBD0"
        stroke="#D8B77A"
        strokeWidth="1.2"
        opacity="0.9"
      />
      <path
        d="M31 30C22 34 11 45 18 49C25 53 30 40 31 30Z"
        fill="#FCE4EC"
        stroke="#EC78A9"
        strokeWidth="1.1"
        opacity="0.9"
      />
      <path
        d="M33 30C42 34 53 45 46 49C39 53 34 40 33 30Z"
        fill="#FCE4EC"
        stroke="#EC78A9"
        strokeWidth="1.1"
        opacity="0.9"
      />
      <path d="M32 18V41" stroke="#49333D" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M32 19C29 14 27 12 25 12" stroke="#D8B77A" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M32 19C35 14 37 12 39 12" stroke="#D8B77A" strokeWidth="1.1" strokeLinecap="round" />
    </motion.svg>
  );
}

export function OrnamentalDivider({ className = 'my-6' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent via-[#D8B77A] to-[#D8B77A]/60" />
      <span className="inline-flex h-2.5 w-2.5 rotate-45 border border-[#D8B77A] bg-[#FCE4EC]" />
      <span className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent via-[#D8B77A] to-[#D8B77A]/60" />
    </div>
  );
}

export function DressCodeIllustrations() {
  return (
    <div className="grid grid-cols-2 gap-6 max-w-md mx-auto" aria-hidden="true">
      <div className="flex flex-col items-center rounded-2xl bg-white/85 p-5 border border-[#EAD1DC] shadow-sm">
        <svg viewBox="0 0 120 150" className="w-24 h-28" fill="none">
          <path
            d="M46 22C46 18 52 16 60 16C68 16 74 18 74 22L70 46L50 46L46 22Z"
            fill="#F8BBD0"
            stroke="#C2185B"
            strokeWidth="1.8"
          />
          <path
            d="M50 46C42 74 24 108 18 134C40 140 80 140 102 134C96 108 78 74 70 46H50Z"
            fill="url(#gownGrad)"
            stroke="#C2185B"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M49 47H71" stroke="#D8B77A" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M48 16L45 10M72 16L75 10" stroke="#D8B77A" strokeWidth="1.4" strokeLinecap="round" />
          <defs>
            <linearGradient id="gownGrad" x1="60" y1="46" x2="60" y2="138" gradientUnits="userSpaceOnUse">
              <stop stopColor="#EC78A9" stopOpacity="0.45" />
              <stop offset="1" stopColor="#FCE4EC" />
            </linearGradient>
          </defs>
        </svg>
        <span className="mt-2 font-serif-elegant text-base font-semibold text-[#49333D]">
          Damas
        </span>
        <span className="text-xs text-[#49333D]/70">Vestido formal</span>
      </div>

      <div className="flex flex-col items-center rounded-2xl bg-white/85 p-5 border border-[#EAD1DC] shadow-sm">
        <svg viewBox="0 0 120 150" className="w-24 h-28" fill="none">
          <path
            d="M36 28L50 20L60 36L70 20L84 28L94 96L82 98L76 52V134H44V52L38 98L26 96L36 28Z"
            fill="#49333D"
            fillOpacity="0.88"
            stroke="#49333D"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M51 21L60 52L69 21H51Z" fill="#FFFFFF" />
          <path d="M54 27L60 31L66 27L66 34L60 30L54 34V27Z" fill="#D8B77A" />
          <path d="M60 52V134" stroke="#EAD1DC" strokeWidth="1" strokeOpacity="0.3" />
        </svg>
        <span className="mt-2 font-serif-elegant text-base font-semibold text-[#49333D]">
          Caballeros
        </span>
        <span className="text-xs text-[#49333D]/70">Traje formal</span>
      </div>
    </div>
  );
}

export function QuinceaneraSilhouette({ className = 'w-32 h-44' }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 190" fill="none" aria-hidden="true" className={className}>
      <path d="M62 20L66 13L70 18L74 13L78 20H62Z" fill="#D8B77A" />
      <circle cx="70" cy="31" r="10" fill="#49333D" opacity="0.85" />
      <path d="M66 40H74L75 49H65L66 40Z" fill="#49333D" opacity="0.85" />
      <path d="M55 54C55 49 62 47 70 47C78 47 85 49 85 54L80 82H60L55 54Z" fill="#EC78A9" opacity="0.85" />
      <path
        d="M60 82C40 105 18 144 12 172C45 182 95 182 128 172C122 144 100 105 80 82H60Z"
        fill="url(#quinceDress)"
        stroke="#D8B77A"
        strokeWidth="1.5"
      />
      <path d="M59 82H81" stroke="#D8B77A" strokeWidth="2.4" strokeLinecap="round" />
      <defs>
        <linearGradient id="quinceDress" x1="70" y1="82" x2="70" y2="178" gradientUnits="userSpaceOnUse">
          <stop stopColor="#EC78A9" stopOpacity="0.65" />
          <stop offset="0.6" stopColor="#F8BBD0" stopOpacity="0.8" />
          <stop offset="1" stopColor="#FCE4EC" />
        </linearGradient>
      </defs>
    </svg>
  );
}

