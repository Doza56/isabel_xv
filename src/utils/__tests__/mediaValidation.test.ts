import { describe, expect, it } from 'vitest';
import { DEFAULT_EVENT_SETTINGS } from '@/config/eventConfig';
import { validateMediaFile } from '@/utils/mediaValidation';

describe('mediaValidation', () => {
  const limits = DEFAULT_EVENT_SETTINGS.mediaLimits;

  it('acepta imágenes JPG/PNG/WEBP dentro del límite', async () => {
    const file = new File([new Uint8Array(1024)], 'recuerdo.jpg', { type: 'image/jpeg' });
    const result = await validateMediaFile(file, limits);
    expect(result.valid).toBe(true);
    expect(result.type).toBe('image');
  });

  it('rechaza archivos ejecutables o formatos no permitidos', async () => {
    const file = new File([new Uint8Array(1024)], 'script.exe', {
      type: 'application/x-msdownload',
    });
    const result = await validateMediaFile(file, limits);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('formato no admitido');
  });

  it('rechaza fotografías que superan el límite configurado', async () => {
    const oversized = new File(
      [new Uint8Array((limits.maxPhotoSizeMB + 1) * 1024 * 1024)],
      'enorme.png',
      { type: 'image/png' }
    );
    const result = await validateMediaFile(oversized, limits);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('supera el límite');
  });
});
