import { describe, expect, it } from 'vitest';
import { buildCloudinaryThumbnailUrl } from '@/services/cloudinaryService';

describe('cloudinaryService', () => {
  it('genera URL optimizada para miniaturas de fotografías', () => {
    const src = 'https://res.cloudinary.com/demo/image/upload/v1234/isabel-xv/foto.jpg';
    expect(buildCloudinaryThumbnailUrl(src, 'image')).toBe(
      'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_720/v1234/isabel-xv/foto.jpg'
    );
  });

  it('genera carátula JPG del primer fotograma para videos', () => {
    const src = 'https://res.cloudinary.com/demo/video/upload/v1234/isabel-xv/baile.mp4';
    expect(buildCloudinaryThumbnailUrl(src, 'video')).toBe(
      'https://res.cloudinary.com/demo/video/upload/so_0,f_jpg,q_auto,w_640/v1234/isabel-xv/baile.jpg'
    );
  });
});
