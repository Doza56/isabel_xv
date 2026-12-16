import { motion } from 'motion/react';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

const PETALS = [
  { id: 1, left: '8%', delay: 0, duration: 11, size: 14, color: '#F8BBD0' },
  { id: 2, left: '24%', delay: 2.2, duration: 13, size: 11, color: '#FCE4EC' },
  { id: 3, left: '44%', delay: 4.5, duration: 12, size: 13, color: '#EC78A9' },
  { id: 4, left: '66%', delay: 1.4, duration: 14, size: 12, color: '#F8BBD0' },
  { id: 5, left: '84%', delay: 3.6, duration: 11.5, size: 15, color: '#EAD1DC' },
  { id: 6, left: '92%', delay: 5.2, duration: 13.5, size: 10, color: '#F8BBD0' },
];

export function FloatingPetals() {
  const reduced = useReducedMotionSafe();
  if (reduced) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    >
      {PETALS.map((petal) => (
        <motion.span
          key={petal.id}
          style={{
            left: petal.left,
            width: petal.size,
            height: petal.size * 0.72,
            backgroundColor: petal.color,
          }}
          className="absolute -top-8 rounded-[65%_35%_70%_30%/55%_45%_55%_45%] opacity-45 shadow-xs"
          initial={{ y: -20, x: 0, rotate: 0 }}
          animate={{
            y: ['0vh', '105vh'],
            x: [0, 26, -18, 12],
            rotate: [0, 140, 280],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}

