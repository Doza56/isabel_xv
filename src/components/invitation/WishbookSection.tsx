import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'motion/react';
import { CheckCircle2, Heart, HeartHandshake, Loader2, Send } from 'lucide-react';
import { FirebaseSetupBanner } from '@/components/common/FirebaseSetupBanner';
import { OrnamentalDivider } from '@/components/common/FloralDecorations';
import { isFirebaseConfigured } from '@/firebase/client';
import { useEventSettings } from '@/hooks/useEventSettings';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { wishSchema } from '@/schemas';
import { submitWish, subscribeApprovedWishes } from '@/services/wishesService';
import type { Wish } from '@/types';
import { formatShortDate } from '@/utils/formatters';
import { checkClientCooldown, recordClientAction } from '@/utils/rateLimiter';
import type { z } from 'zod';

type WishFormValues = z.infer<typeof wishSchema>;

export function WishbookSection() {
  const { settings } = useEventSettings();
  const reduced = useReducedMotionSafe();
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loadingWishes, setLoadingWishes] = useState(isFirebaseConfigured);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WishFormValues>({
    resolver: zodResolver(wishSchema),
    defaultValues: {
      guestName: '',
      message: '',
      website: '',
    },
  });

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoadingWishes(false);
      return;
    }

    const unsubscribe = subscribeApprovedWishes(
      (list) => {
        setWishes(list);
        setLoadingWishes(false);
      },
      () => {
        setLoadingWishes(false);
      }
    );

    return unsubscribe;
  }, []);

  const onSubmit = async (values: WishFormValues) => {
    setSubmitError(null);
    setSubmitSuccess(false);

    if (values.website) {
      return;
    }

    const cooldown = checkClientCooldown('wish_submit', 30_000);
    if (!cooldown.allowed) {
      setSubmitError(
        `Por favor espera ${cooldown.retryAfterSeconds}s antes de enviar otro mensaje.`
      );
      return;
    }

    try {
      await submitWish(values.guestName, values.message);
      recordClientAction('wish_submit');
      setSubmitSuccess(true);
      reset();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'No pudimos guardar tu mensaje en este momento. Intenta nuevamente.'
      );
    }
  };

  return (
    <section
      id="deseos"
      className="bg-gradient-to-b from-white via-[#FCE4EC]/35 to-white px-4 py-16 sm:py-20"
    >
      <motion.div
        initial={reduced ? undefined : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.65 }}
        className="mx-auto max-w-4xl"
      >
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#C2185B]">
            Libro de deseos
          </p>
          <h2 className="mt-2 font-serif-elegant text-3xl font-semibold text-[#49333D] sm:text-4xl">
            ¿Qué le deseas a {settings.birthdayName}?
          </h2>
          <OrnamentalDivider />
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          {/* Formulario */}
          <div className="card-romantic rounded-3xl p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-2 text-[#C2185B]">
              <HeartHandshake className="h-5 w-5" />
              <h3 className="font-serif-elegant text-xl font-semibold text-[#49333D]">
                Escribe tu felicitación
              </h3>
            </div>

            <FirebaseSetupBanner context="Configura Firebase (.env.local) para recibir y moderar los mensajes del libro de deseos." />

            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4" noValidate>
              {/* Campo honeypot oculto antispam */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="wish-website">Sitio web</label>
                <input id="wish-website" type="text" tabIndex={-1} {...register('website')} />
              </div>

              <div>
                <label
                  htmlFor="wish-guest-name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#49333D]"
                >
                  Tu nombre *
                </label>
                <input
                  id="wish-guest-name"
                  type="text"
                  placeholder="Ej. Familia Pérez"
                  {...register('guestName')}
                  className="w-full rounded-xl border border-[#EAD1DC] bg-white px-4 py-3 text-sm text-[#49333D] outline-none transition focus:border-[#EC78A9] focus:ring-2 focus:ring-[#F8BBD0]"
                />
                {errors.guestName && (
                  <p className="mt-1 text-xs text-[#C2185B]">{errors.guestName.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="wish-message"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#49333D]"
                >
                  Mensaje para {settings.birthdayName} *
                </label>
                <textarea
                  id="wish-message"
                  rows={4}
                  placeholder={`Escribe un deseo especial para ${settings.birthdayName}...`}
                  {...register('message')}
                  className="w-full resize-none rounded-xl border border-[#EAD1DC] bg-white px-4 py-3 text-sm text-[#49333D] outline-none transition focus:border-[#EC78A9] focus:ring-2 focus:ring-[#F8BBD0]"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[#C2185B]">{errors.message.message}</p>
                )}
              </div>

              <p className="text-[11px] leading-relaxed text-[#49333D]/65">
                Por privacidad, los mensajes pasan por una breve revisión administrativa antes de
                mostrarse públicamente.
              </p>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#C2185B]/30 bg-[#FCE4EC] px-3.5 py-2.5 text-xs font-medium text-[#C2185B]"
                >
                  {submitError}
                </div>
              )}

              {submitSuccess && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    ¡Gracias por tus hermosas palabras! Tu mensaje fue enviado y aparecerá aquí en
                    cuanto sea aprobado.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-105 disabled:opacity-65"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Enviar mis deseos
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Tarjetas de deseos aprobados */}
          <div className="space-y-4">
            <h3 className="font-serif-elegant text-xl font-semibold text-[#49333D]">
              Mensajes compartidos ({wishes.length})
            </h3>

            {loadingWishes ? (
              <div className="flex items-center gap-2 rounded-2xl border border-[#EAD1DC] bg-white p-6 text-sm text-[#49333D]/70">
                <Loader2 className="h-4 w-4 animate-spin text-[#C2185B]" />
                Cargando felicitaciones...
              </div>
            ) : wishes.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#EAD1DC] bg-white/80 p-8 text-center">
                <Heart className="mx-auto h-9 w-9 text-[#EC78A9]" />
                <p className="mt-3 font-serif-elegant text-lg font-semibold text-[#49333D]">
                  Sé de los primeros en dejar un recuerdo
                </p>
                <p className="mt-1 text-xs text-[#49333D]/70">
                  Los deseos aprobados por {settings.birthdayName} aparecerán en esta sección.
                </p>
              </div>
            ) : (
              <div className="max-h-[460px] space-y-3 overflow-y-auto pr-1">
                {wishes.map((wish) => (
                  <article
                    key={wish.id}
                    className="rounded-2xl border border-[#EAD1DC] bg-white/95 p-5 shadow-xs"
                  >
                    <p className="font-serif-elegant text-lg italic leading-relaxed text-[#49333D]">
                      “{wish.message}”
                    </p>
                    <div className="mt-3 flex items-center justify-between text-xs text-[#49333D]/65">
                      <span className="font-semibold text-[#C2185B]">{wish.guestName}</span>
                      <span>
                        {formatShortDate(wish.approvedAt ?? wish.createdAt, settings.timezone)}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
