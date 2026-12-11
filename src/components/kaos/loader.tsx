import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { KaosLogo } from './kaos-logo';
import { useLanguage } from '../../contexts/LanguageContext';
import { UI } from '../../translations/ui';
import { prefersReducedMotion } from '../../lib/motion';
import { lockScroll } from '../../lib/smooth-scroll';

interface LoaderProps {
  /** Real work to wait for. Each resolved promise moves the counter. */
  tasks: Array<() => Promise<unknown>>;
  /** Called as the red takes over the screen, so the hero can start under it. */
  onReveal: () => void;
  onDone: () => void;
}

const MIN_DURATION = 1700;

/**
 * The K draws itself while a counter follows real preloading. At 100 the K
 * fills red and grows until the whole screen is red, which is the hero.
 */
export function Loader({ tasks, onReveal, onDone }: LoaderProps): React.ReactElement {
  const { language } = useLanguage();
  const lines = UI[language].loader;
  const rootRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setLineIndex((i) => (i + 1) % lines.length), 900);
    return () => window.clearInterval(id);
  }, [lines.length]);

  useEffect(() => {
    lockScroll(true);
    const reduced = prefersReducedMotion();
    const started = performance.now();
    let target = 0;
    let shown = 0;
    let finished = false;
    let raf = 0;
    let done = 0;

    const total = Math.max(1, tasks.length);
    tasks.forEach((task) => {
      task()
        .catch(() => undefined)
        .finally(() => {
          done += 1;
          target = done / total;
        });
    });

    const path = pathRef.current;
    if (path) gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 });

    const exit = () => {
      finished = true;
      const root = rootRef.current;
      const logo = logoRef.current;
      if (!root || !logo || !path) {
        onReveal();
        onDone();
        return;
      }
      if (reduced) {
        onReveal();
        gsap.to(root, { opacity: 0, duration: 0.4, onComplete: finish });
        return;
      }
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(path, { fill: '#E8221B', strokeOpacity: 0, duration: 0.35, ease: 'power2.out' })
        .to('[data-loader-fade]', { opacity: 0, y: -12, duration: 0.3, stagger: 0.03, ease: 'power2.out' }, '<')
        .to(logo, { scale: 1.12, rotate: -6, duration: 0.25, ease: 'power2.out' })
        .to(logo, {
          scale: 95,
          rotate: 4,
          duration: 0.95,
          ease: 'expo.in',
          onComplete: onReveal,
        })
        .set(root, { backgroundColor: 'transparent' })
        .to(root, { opacity: 0, duration: 0.25, ease: 'none' });
    };

    const finish = () => {
      lockScroll(false);
      onDone();
    };

    const loop = () => {
      const elapsed = performance.now() - started;
      const timeCap = Math.min(1, elapsed / MIN_DURATION);
      const goal = Math.min(target, timeCap);
      shown += (goal - shown) * 0.12;
      if (goal >= 1 && shown > 0.995) shown = 1;
      if (countRef.current) countRef.current.textContent = String(Math.round(shown * 100)).padStart(3, '0');
      if (path) path.style.strokeDashoffset = String(1 - shown);
      if (shown >= 1 && !finished) {
        exit();
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lockScroll(false);
    };
    // The loader runs once per mount by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-canvas text-bone"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div data-loader-fade className="absolute left-5 top-5 md:left-8 md:top-7">
        <span className="k-label text-bone-soft">KAOS / Mauricio Guerra Navarro</span>
      </div>
      <div data-loader-fade className="absolute right-5 top-5 md:right-8 md:top-7">
        <span className="k-label text-bone-soft">Monterrey, México</span>
      </div>

      <KaosLogo
        ref={logoRef}
        pathRef={pathRef}
        fill="transparent"
        className="h-[34vh] w-auto will-change-transform"
        style={{ transformOrigin: '49% 44%', overflow: 'visible' }}
        pathProps={{
          stroke: '#F3EEE8',
          strokeWidth: 1.4,
          vectorEffect: 'non-scaling-stroke',
          pathLength: 1,
          strokeLinejoin: 'round',
        }}
      />

      <div data-loader-fade className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-6 md:bottom-8 md:left-8 md:right-8">
        <p className="max-w-[16rem] text-sm text-bone-soft md:text-base" key={lineIndex}>
          {lines[lineIndex]}
        </p>
        <span
          ref={countRef}
          className="font-display text-[22vw] font-semibold leading-[0.8] tabular-nums text-bone md:text-[12vw]"
          aria-hidden="true"
        >
          000
        </span>
      </div>
    </div>
  );
}
