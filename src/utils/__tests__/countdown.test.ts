import { describe, expect, it } from 'vitest';
import { calculateCountdown, getCalendarDateInTimezone } from '@/utils/countdown';

describe('countdown utils (America/Lima)', () => {
  it('calcula días, horas, minutos y segundos antes del evento', () => {
    // 2026-12-20 16:00:00 -05:00 => exactamente 2 días antes de 2026-12-22 16:00:00 -05:00
    const now = new Date('2026-12-20T21:00:00Z');
    const state = calculateCountdown('2026-12-22', '16:00', now, 'America/Lima');

    expect(state.phase).toBe('upcoming');
    expect(state.days).toBe(2);
    expect(state.hours).toBe(0);
    expect(state.minutes).toBe(0);
    expect(state.seconds).toBe(0);
  });

  it('cambia a fase "today" durante el día del evento en hora de Lima', () => {
    // 2026-12-22 00:30:00 -05:00 = 2026-12-22T05:30:00Z
    const now = new Date('2026-12-22T05:30:00Z');
    const state = calculateCountdown('2026-12-22', '16:00', now, 'America/Lima');
    expect(state.phase).toBe('today');
  });

  it('cambia a fase "finished" después del día del evento en hora de Lima', () => {
    // 2026-12-23 00:10:00 -05:00 = 2026-12-23T05:10:00Z
    const now = new Date('2026-12-23T05:10:00Z');
    const state = calculateCountdown('2026-12-22', '16:00', now, 'America/Lima');
    expect(state.phase).toBe('finished');
  });

  it('formatea correctamente el día calendario en America/Lima frente a UTC', () => {
    // 2026-12-23T03:00:00Z aún es 2026-12-22 22:00 en Lima
    const date = new Date('2026-12-23T03:00:00Z');
    expect(getCalendarDateInTimezone(date, 'America/Lima')).toBe('2026-12-22');
  });
});
