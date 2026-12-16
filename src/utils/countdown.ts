export type CountdownPhase = 'upcoming' | 'today' | 'finished';

export interface CountdownState {
  phase: CountdownPhase;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const LIMA_OFFSET_SUFFIX = '-05:00'; // Perú (America/Lima) no utiliza horario de verano (UTC-5 fijo)

/**
 * Obtiene la fecha calendario actual (YYYY-MM-DD) en la zona horaria indicada (por defecto America/Lima).
 */
export function getCalendarDateInTimezone(date: Date, timeZone = 'America/Lima'): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '12';
  const day = parts.find((p) => p.type === 'day')?.value ?? '22';
  return `${year}-${month}-${day}`;
}

/**
 * Construye el instante exacto del evento en America/Lima.
 */
export function getEventTargetTimestamp(eventDateISO: string, eventTime24: string): number {
  const safeTime = /^\d{2}:\d{2}$/.test(eventTime24) ? eventTime24 : '14:00';
  const isoString = `${eventDateISO}T${safeTime}:00${LIMA_OFFSET_SUFFIX}`;
  const parsed = Date.parse(isoString);
  return Number.isNaN(parsed) ? Date.parse(`2026-12-22T14:00:00${LIMA_OFFSET_SUFFIX}`) : parsed;
}

/**
 * Calcula la cuenta regresiva respecto a la zona horaria America/Lima.
 */
export function calculateCountdown(
  eventDateISO: string,
  eventTime24: string,
  now: Date = new Date(),
  timeZone = 'America/Lima'
): CountdownState {
  const todayInLima = getCalendarDateInTimezone(now, timeZone);

  if (todayInLima === eventDateISO) {
    return {
      phase: 'today',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  if (todayInLima > eventDateISO) {
    return {
      phase: 'finished',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const targetMs = getEventTargetTimestamp(eventDateISO, eventTime24);
  const diffMs = Math.max(0, targetMs - now.getTime());

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    phase: 'upcoming',
    days,
    hours,
    minutes,
    seconds,
  };
}
