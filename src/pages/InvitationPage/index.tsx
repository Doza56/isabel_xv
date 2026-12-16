import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Camera, Upload } from 'lucide-react';
import { FloatingPetals } from '@/components/common/FloatingPetals';
import { CountdownSection } from '@/components/invitation/CountdownSection';
import { DressCodeSection } from '@/components/invitation/DressCodeSection';
import { EnvelopeCover } from '@/components/invitation/EnvelopeCover';
import { LocationSection } from '@/components/invitation/LocationSection';
import { MainInvitationSection } from '@/components/invitation/MainInvitationSection';
import { PersonalGallerySection } from '@/components/invitation/PersonalGallerySection';
import { RsvpSection } from '@/components/invitation/RsvpSection';
import { WishbookSection } from '@/components/invitation/WishbookSection';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { useEventSettings } from '@/hooks/useEventSettings';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';

export function InvitationPage() {
  const { settings } = useEventSettings();
  const reduced = useReducedMotionSafe();
  const [opened, setOpened] = useState(false);

  return (
    <div className="min-h-screen bg-white text-[#49333D]">
      <FloatingPetals />

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key="cover"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: reduced ? 0.15 : 0.45 } }}
          >
            <EnvelopeCover onOpen={() => setOpened(true)} />
          </motion.div>
        ) : (
          <motion.main
            key="content"
            initial={reduced ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <MainInvitationSection />
            <CountdownSection />
            <LocationSection />
            <DressCodeSection />
            <PersonalGallerySection />
            <WishbookSection />
            <RsvpSection />

            {/* Invitación al Álbum Colaborativo */}
            <section className="bg-gradient-to-b from-white to-[#FCE4EC]/50 px-4 py-14">
              <div className="card-romantic mx-auto max-w-3xl rounded-[2rem] p-8 text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#C2185B]">
                  Nuestros recuerdos
                </p>
                <h2 className="mt-2 font-serif-elegant text-3xl font-semibold text-[#49333D]">
                  Álbum colaborativo — XV años de {settings.birthdayName}
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#49333D]/80">
                  Cada fotografía cuenta una historia. Comparte las fotos y videos que tomes durante
                  la celebración para conservar los momentos más bonitos de esta noche.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    to="/subir"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-105"
                  >
                    <Upload className="h-4 w-4" />
                    Compartir mis fotografías
                  </Link>
                  <Link
                    to="/album"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#EC78A9] bg-white px-6 py-3 text-sm font-semibold text-[#C2185B] transition hover:bg-[#FCE4EC]/60"
                  >
                    <Camera className="h-4 w-4" />
                    Ver álbum
                  </Link>
                </div>
              </div>
            </section>

            <SiteFooter />
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
