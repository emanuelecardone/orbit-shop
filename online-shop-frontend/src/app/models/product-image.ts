const CATEGORY_FALLBACKS: Record<string, string> = {
  audio: '/images/fallback-audio.svg',
  periferiche: '/images/fallback-periferiche.svg',
  wearable: '/images/fallback-wearable.svg',
  accessori: '/images/fallback-accessori.svg',
  fotografia: '/images/fallback-fotografia.svg',
  'casa & ufficio': '/images/fallback-casa-ufficio.svg',
};

export function fallbackImageForCategory(category: string): string {
  return CATEGORY_FALLBACKS[category.trim().toLocaleLowerCase('it')] ?? '/images/fallback-electronics.svg';
}
