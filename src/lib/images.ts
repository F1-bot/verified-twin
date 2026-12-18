/**
 * Responsive widths that never upscale: the candidates smaller than the original,
 * plus the largest useful width capped at the original width.
 */
export function widthsFor(original: number, candidates: number[]): number[] {
  const out = candidates.filter((c) => c < original);
  const top = Math.min(original, Math.max(...candidates));
  if (!out.includes(top)) out.push(top);
  return out;
}

/** Modern formats first; the <img> fallback is JPEG (photos and slides alike). */
export const PICTURE_FORMATS = ['avif', 'webp'] as const;
export const FALLBACK_FORMAT = 'jpg' as const;
