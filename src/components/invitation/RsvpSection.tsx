import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'motion/react';
import { CalendarCheck2, CheckCircle2, Loader2 } from 'lucide-react';
import { FirebaseSetupBanner } from '@/components/common/FirebaseSetupBanner';
import { OrnamentalDivider } from '@/components/common/FloralDecorations';
import { useEventSettings } from '@/hooks/useEventSettings';
import { useReducedMotionSafe } from '@/hooks/useReducedMotionSafe';
import { createRsvpSchema } from '@/schemas';
import { submitGuestRsvp } from '@/services/guestsService';
import { checkClientCooldown, recordClientAction } from '@/utils/rateLimiter';

interface RsvpFormValues {
  fullName: string;
  attendance: 'yes' | 'no';
  website?: string;
}

export function RsvpSection() {
  const { settings } = useEventSettings();
  const reduced = useReducedMotionSafe();
  const [confirmedGuest, setConfirmedGuest] = useState<{
    fullName: string;
    attendance: 'yes' | 'no';
  } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const schema = useMemo(
    () => createRsvpSchema(settings.maxCompanionsPerGuest),
    [settings.maxCompanionsPerGuest]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RsvpFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      attendance: 'yes',
      website: '',
    },
  });

  const onSubmit = async (values: RsvpFormValues) => {
    setSubmitError(null);

    if (values.website) return;

    const cooldown = checkClientCooldown('rsvp_submit', 20_000);
    if (!cooldown.allowed) {
      setSubmitError(
        `Por favor espera ${cooldown.retryAfterSeconds}s antes de enviar otra confirmación.`
      );
      return;
    }

    try {
      await submitGuestRsvp({
        fullName: values.fullName,
        attendance: values.attendance,
        companions: 0,
        comment: '',
      });

      recordClientAction('rsvp_submit');
      setConfirmedGuest({
        fullName: values.fullName.trim(),
        attendance: values.attendance,
      });
      reset();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'No pudimos registrar tu confirmación. Intenta nuevamente.'
      );
    }
  };

  return (
    <section id="confirmar" className="px-4 py-16 sm:py-20">
      <motion.div
        initial={reduced ? undefined : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65 }}
        className="mx-auto max-w-2xl"
      >
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#C2185B]">
            Tu presencia es muy importante
          </p>
          <h2 className="mt-2 font-serif-elegant text-3xl font-semibold text-[#49333D] sm:text-4xl">
            Confirma tu asistencia
          </h2>
          <OrnamentalDivider />
        </div>

        <div className="card-romantic mt-6 rounded-[2rem] p-6 sm:p-10">
          <FirebaseSetupBanner context="Configura Firebase (.env.local) para registrar confirmaciones reales de asistencia en Firestore." />

          {confirmedGuest ? (
            <div className="py-4 text-center" role="status">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h3 className="mt-3 font-serif-elegant text-2xl font-semibold text-[#49333D]">
                ¡Confirmación registrada!
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#49333D]/80">
                Gracias, <strong>{confirmedGuest.fullName}</strong>.{' '}
                {confirmedGuest.attendance === 'yes'
                  ? `Nos alegrará muchísimo celebrar contigo en ${settings.venueName}.`
                  : 'Agradecemos mucho que nos hayas avisado. Te llevaremos en el corazón esa noche.'}
              </p>
              <button
                type="button"
                onClick={() => setConfirmedGuest(null)}
                className="mt-6 rounded-full border border-[#EAD1DC] px-5 py-2 text-xs font-semibold text-[#C2185B] hover:bg-[#FCE4EC]"
              >
                Registrar a otro invitado
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-5" noValidate>
              {/* Campo honeypot oculto antispam */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="rsvp-website">Website</label>
                <input id="rsvp-website" type="text" tabIndex={-1} {...register('website')} />
              </div>

              <div>
                <label
                  htmlFor="rsvp-full-name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#49333D]"
                >
                  Nombre completo *
                </label>
                <input
                  id="rsvp-full-name"
                  type="text"
                  placeholder="Ej. María Fernanda Torres"
                  {...register('fullName')}
                  className="w-full rounded-xl border border-[#EAD1DC] bg-white px-4 py-3 text-sm text-[#49333D] outline-none transition focus:border-[#EC78A9] focus:ring-2 focus:ring-[#F8BBD0]"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-[#C2185B]">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#49333D]">
                  ¿Podrás acompañarnos? *
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#EAD1DC] bg-white px-4 py-3 text-sm font-medium transition has-[:checked]:border-[#C2185B] has-[:checked]:bg-[#FCE4EC]/70 has-[:checked]:text-[#C2185B]">
                    <input
                      type="radio"
                      value="yes"
                      {...register('attendance')}
                      className="accent-[#C2185B]"
                    />
                    Sí asistiré
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#EAD1DC] bg-white px-4 py-3 text-sm font-medium transition has-[:checked]:border-[#C2185B] has-[:checked]:bg-[#FCE4EC]/70 has-[:checked]:text-[#C2185B]">
                    <input
                      type="radio"
                      value="no"
                      {...register('attendance')}
                      className="accent-[#C2185B]"
                    />
                    No podré asistir
                  </label>
                </div>
                {errors.attendance && (
                  <p className="mt-1 text-xs text-[#C2185B]">{errors.attendance.message}</p>
                )}
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#C2185B]/30 bg-[#FCE4EC] px-3.5 py-2.5 text-xs font-medium text-[#C2185B]"
                >
                  {submitError}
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
                    Registrando...
                  </>
                ) : (
                  <>
                    <CalendarCheck2 className="h-4 w-4" />
                    Confirmar asistencia
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </section>
  );
}
