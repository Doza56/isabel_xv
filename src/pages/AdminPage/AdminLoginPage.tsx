import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { FirebaseSetupBanner } from '@/components/common/FirebaseSetupBanner';
import {
  ElegantCrownIcon,
  WatercolorRoseCluster,
} from '@/components/common/FloralDecorations';
import { useAuth } from '@/hooks/useAuth';
import { adminLoginSchema } from '@/schemas';
import { signInAdmin } from '@/services/authService';
import type { z } from 'zod';

type LoginValues = z.infer<typeof adminLoginSchema>;

export function AdminLoginPage() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [authError, setAuthError] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from || '/admin';

  useEffect(() => {
    if (!loading && user && isAdmin) {
      navigate(from, { replace: true });
    }
  }, [from, isAdmin, loading, navigate, user]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginValues) => {
    setAuthError(null);
    try {
      await signInAdmin(values.email, values.password);
      navigate(from, { replace: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo iniciar sesión. Verifica tus datos.';
      setAuthError(message);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-[#FCE4EC]/75 via-white to-[#FCE4EC]/40 px-4 py-12 text-[#49333D]">
      <WatercolorRoseCluster className="pointer-events-none fixed -left-16 -top-12 h-56 w-56 opacity-60" />
      <WatercolorRoseCluster
        flip
        className="pointer-events-none fixed -right-16 -bottom-12 h-56 w-56 opacity-60"
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2185B] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a la invitación
          </Link>
        </div>

        <div className="card-romantic rounded-[2rem] p-7 sm:p-9">
          <div className="text-center">
            <ElegantCrownIcon className="mx-auto h-10 w-12" />
            <h1 className="mt-2 font-serif-elegant text-3xl font-semibold text-[#49333D]">
              Acceso Administrativo
            </h1>
            <p className="mt-1 text-xs text-[#49333D]/70">
              Uso exclusivo para Isabel y la organización del evento
            </p>
          </div>

          <div className="mt-5">
            <FirebaseSetupBanner context="Configura Firebase Authentication (.env.local) y registra el primer administrador siguiendo docs/ADMIN_GUIDE.md." />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#49333D]"
              >
                Correo electrónico
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="admin@ejemplo.com"
                {...register('email')}
                className="w-full rounded-xl border border-[#EAD1DC] bg-white px-4 py-3 text-sm text-[#49333D] outline-none transition focus:border-[#EC78A9] focus:ring-2 focus:ring-[#F8BBD0]"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-[#C2185B]">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#49333D]"
              >
                Contraseña
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...register('password')}
                className="w-full rounded-xl border border-[#EAD1DC] bg-white px-4 py-3 text-sm text-[#49333D] outline-none transition focus:border-[#EC78A9] focus:ring-2 focus:ring-[#F8BBD0]"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-[#C2185B]">{errors.password.message}</p>
              )}
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-xl border border-[#C2185B]/30 bg-[#FCE4EC] px-3.5 py-2.5 text-xs font-medium text-[#C2185B]"
              >
                {authError}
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
                  Verificando...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Iniciar sesión
                </>
              )}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#49333D]/60">
            <ShieldCheck className="h-3.5 w-3.5 text-[#D8B77A]" />
            <span>Verificación protegida por Firebase Authentication</span>
          </div>
        </div>
      </div>
    </div>
  );
}
