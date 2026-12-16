import { describe, expect, it } from 'vitest';
import { createRsvpSchema, wishSchema } from '@/schemas';

describe('Zod validation schemas', () => {
  it('fuerza acompañantes a 0 si el invitado no asistirá', () => {
    const schema = createRsvpSchema(5);
    const parsed = schema.parse({
      fullName: 'Carlos Mendoza',
      attendance: 'no',
      companions: 3,
      comment: 'Muchos éxitos',
      website: '',
    });
    expect(parsed.companions).toBe(0);
  });

  it('rechaza acompañantes negativos o mayores al límite', () => {
    const schema = createRsvpSchema(4);
    expect(() =>
      schema.parse({
        fullName: 'Carlos Mendoza',
        attendance: 'yes',
        companions: -1,
      })
    ).toThrow();
    expect(() =>
      schema.parse({
        fullName: 'Carlos Mendoza',
        attendance: 'yes',
        companions: 5,
      })
    ).toThrow();
  });

  it('bloquea enlaces sospechosos en el libro de deseos', () => {
    expect(() =>
      wishSchema.parse({
        guestName: 'Spammer',
        message: 'Visita https://spam.example.com ahora',
      })
    ).toThrow();
  });
});
