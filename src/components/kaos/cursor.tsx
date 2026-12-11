import React, { useEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/smooth-scroll';
import { useLanguage } from '../../contexts/LanguageContext';
import { UI, UiCopy } from '../../translations/ui';
import { hasFinePointer, prefersReducedMotion } from '../../lib/motion';
import { CURSOR_EVENT } from './stage';

type CursorKey = keyof UiCopy['cursor'];

/**
 * A red dot that grows into a labelled disc over anything that does something.
 * Mouse and trackpad only; touch keeps the platform's behaviour.
 */
export function Cursor(): React.ReactElement | null {
  const { language } = useLanguage();
  const labels = UI[language].cursor;
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<CursorKey | null>(null);
  const [link, setLink] = useState(false);
  const [down, setDown] = useState(false);

  useEffect(() => {
    setEnabled(hasFinePointer());
  }, []);

  useEffect(() => {
    const dot = dotRef.current;
    if (!enabled || !dot) return undefined;
    document.documentElement.classList.add('has-cursor');
    const reduced = prefersReducedMotion();
    const x = gsap.quickTo(dot, 'x', { duration: reduced ? 0 : 0.35, ease: 'expo.out' });
    const y = gsap.quickTo(dot, 'y', { duration: reduced ? 0 : 0.35, ease: 'expo.out' });
    let forced: CursorKey | null = null;
    let hovered: CursorKey | null = null;
    let shown = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!shown) {
        shown = true;
        gsap.set(dot, { x: e.clientX, y: e.clientY });
        dot.style.opacity = '1';
      }
      x(e.clientX);
      y(e.clientY);
      const target = e.target as Element | null;
      const holder = target?.closest?.('[data-cursor]');
      hovered = (holder?.getAttribute('data-cursor') as CursorKey) || null;
      setLabel(forced ?? hovered);
      setLink(!!target?.closest?.('a,button,[role="tab"],input,textarea,label'));
    };
    const onForce = (e: Event) => {
      forced = ((e as CustomEvent).detail as CursorKey) || null;
      setLabel(forced ?? hovered);
    };
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);
    const onLeave = () => {
      dot.style.opacity = '0';
      shown = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener(CURSOR_EVENT, onForce);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener(CURSOR_EVENT, onForce);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const big = label !== null;
  const size = big ? 84 : link ? 40 : 14;
  const scale = down ? 0.85 : 1;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[300] opacity-0"
      style={{ transition: 'opacity 200ms' }}
    >
      <div
        className="grid place-items-center rounded-full border-2 border-canvas bg-red text-canvas"
        style={{
          width: size,
          height: size,
          transform: `translate(-50%, -50%) scale(${scale})`,
          transition: 'width 260ms cubic-bezier(0.23,1,0.32,1), height 260ms cubic-bezier(0.23,1,0.32,1), transform 160ms cubic-bezier(0.23,1,0.32,1), opacity 200ms',
          opacity: link && !big ? 0.55 : 1,
        }}
      >
        {big && <span className="k-label text-[0.68rem] font-semibold">{labels[label as CursorKey]}</span>}
      </div>
    </div>
  );
}
