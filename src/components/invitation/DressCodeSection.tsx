import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import {
  ButterflyAccent,
  DressCodeIllustrations,
  OrnamentalDivider,
} from '@/components/common/FloralDecorations';
import { useEventSettings } from '@/hooks/useEventSettings';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

export function DressCodeSection() {
  const { settings } = useEventSettings();
  const reduced = useReducedMotionSafe();

  return (
    <section
      id="vestimenta"
      className="relative overflow-hidden bg-gradient-to-b from-[#FCE4EC]/45 via-[#F8BBD0]/25 to-white px-4 py-16 sm:py-20"
    >
      <ButterflyAccent className="pointer-events-none absolute left-[10%] top-12 h-9 w-9 opacity-75" />
      <ButterflyAccent className="pointer-events-none absolute right-[10%] bottom-12 h-10 w-10 opacity-75" />

      <motion.div
        initial={reduced ? undefined : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65 }}
        className="mx-auto max-w-3xl text-center"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[#EAD1DC] bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-[#C2185B]">
          <Sparkles className="h-3.5 w-3.5 text-[#D8B77A]" />
          Código de vestimenta
        </div>

        <h2 className="mt-3 font-script text-5xl text-[#C2185B] sm:text-6xl">
          {settings.dressCodeSubtitle}
        </h2>

        <p className="mt-2 font-serif-elegant text-xl font-semibold tracking-wide text-[#49333D] sm:text-2xl">
          Código de vestimenta:{' '}
          <span className="uppercase text-[#C2185B]">{settings.dressCode}</span>
        </p>

        <OrnamentalDivider />

        <DressCodeIllustrations />

        <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-[#49333D]/75">
          Elige el atuendo formal con el que te sientas cómodo y radiante para disfrutar esta noche
          tan especial junto a {settings.birthdayName}.
        </p>
      </motion.div>
    </section>
  );
}
