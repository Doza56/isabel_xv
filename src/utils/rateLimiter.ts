const STORAGE_PREFIX = 'isabel_xv_rl_';

/**
 * Control de frecuencia en el cliente para evitar envíos accidentales repetidos
 * o spam básico (complementario a App Check y Firestore Security Rules).
 */
export function checkClientCooldown(actionKey: string, cooldownMs: number): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${actionKey}`);
    if (!raw) return { allowed: true, retryAfterSeconds: 0 };
    const lastTs = Number(raw);
    if (!Number.isFinite(lastTs)) return { allowed: true, retryAfterSeconds: 0 };
    const elapsed = Date.now() - lastTs;
    if (elapsed < cooldownMs) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil((cooldownMs - elapsed) / 1000),
      };
    }
    return { allowed: true, retryAfterSeconds: 0 };
  } catch {
    return { allowed: true, retryAfterSeconds: 0 };
  }
}

export function recordClientAction(actionKey: string): void {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${actionKey}`, String(Date.now()));
  } catch {
    // Ignorar si localStorage no está disponible en modo privado estricto
  }
}
