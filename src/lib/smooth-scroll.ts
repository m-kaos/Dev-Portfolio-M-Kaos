import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './motion';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let tick: ((time: number) => void) | null = null;
const velocityListeners = new Set<(velocity: number, progress: number) => void>();

/**
 * One Lenis instance for the whole app, driven by GSAP's ticker so ScrollTrigger
 * and the smooth scroll read the same frame. Reduced motion keeps native scroll.
 */
export function startSmoothScroll(): Lenis | null {
  if (lenis || prefersReducedMotion()) return lenis;

  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
  });

  lenis.on('scroll', (instance: Lenis) => {
    ScrollTrigger.update();
    velocityListeners.forEach((listener) => listener(instance.velocity, instance.progress));
  });

  tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function stopSmoothScroll(): void {
  if (tick) gsap.ticker.remove(tick);
  lenis?.destroy();
  lenis = null;
  tick = null;
}

export function getLenis(): Lenis | null {
  return lenis;
}

/** Scroll velocity and page progress, from Lenis or native scroll as a fallback. */
export function onScrollVelocity(listener: (velocity: number, progress: number) => void): () => void {
  velocityListeners.add(listener);
  if (lenis) return () => velocityListeners.delete(listener);

  let last = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    listener(y - last, y / max);
    last = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    velocityListeners.delete(listener);
    window.removeEventListener('scroll', onScroll);
  };
}

export function scrollToTarget(target: string | number | HTMLElement, immediate = false): void {
  if (lenis) {
    lenis.scrollTo(target, { immediate, duration: 1.6, force: true });
    return;
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  el?.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
}

export function lockScroll(locked: boolean): void {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

export { gsap, ScrollTrigger };
