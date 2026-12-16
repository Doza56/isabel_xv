import { describe, expect, it } from 'vitest';
import { escapeCsvCell, formatFileSize, normalizeGuestName } from '@/utils/formatters';

describe('formatters utils', () => {
  it('normaliza nombres eliminando acentos y espacios múltiples', () => {
    expect(normalizeGuestName('  María   Fernanda  Pérez ')).toBe('maria fernanda perez');
  });

  it('protege celdas CSV contra inyección de fórmulas', () => {
    expect(escapeCsvCell('=CMD()')).toBe('"\'=CMD()"');
    expect(escapeCsvCell('+123')).toBe('"\'+123"');
    expect(escapeCsvCell('Isabel "XV"')).toBe('"Isabel ""XV"""');
  });

  it('formatea tamaños de archivo de forma legible', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(2048)).toBe('2.0 KB');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB');
  });
});
