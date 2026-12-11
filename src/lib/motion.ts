/** Shared motion constants and media checks. */

/** Strong ease-out used for every UI transition. Never ease-in. */
export const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
export const GSAP_EASE = 'expo.out';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** True on a real mouse or trackpad, where hover and a custom cursor make sense. */
export function hasFinePointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
