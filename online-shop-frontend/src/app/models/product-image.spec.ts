import { describe, expect, it } from 'vitest';
import { fallbackImageForCategory } from './product-image';

describe('fallbackImageForCategory', () => {
  it.each([
    ['Audio', '/images/fallback-audio.svg'],
    ['Periferiche', '/images/fallback-periferiche.svg'],
    ['Wearable', '/images/fallback-wearable.svg'],
    ['Accessori', '/images/fallback-accessori.svg'],
    ['Fotografia', '/images/fallback-fotografia.svg'],
    ['Casa & Ufficio', '/images/fallback-casa-ufficio.svg'],
    ['Categoria sconosciuta', '/images/fallback-electronics.svg'],
  ])('selects a local fallback for %s', (category, expectedImage) => {
    expect(fallbackImageForCategory(category)).toBe(expectedImage);
  });
});
