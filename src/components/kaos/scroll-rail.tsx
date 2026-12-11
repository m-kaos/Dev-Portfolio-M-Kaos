import React, { useEffect, useRef, useState } from 'react';
import { onScrollVelocity, scrollToTarget } from '../../lib/smooth-scroll';
import { hasFinePointer, clamp } from '../../lib/motion';
import { KaosLogo } from './kaos-logo';

/**
 * The scrollbar. A thin rail on the right edge; the thumb is a tiny K that
 * spins with scroll speed. Drag it, or click the rail to jump.
 */
export function ScrollRail(): React.ReactElement | null {
  const [enabled, setEnabled] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    setEnabled(hasFinePointer());
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    let angle = 0;
    let spin = 0;
    let raf = 0;
    let progress = 0;
    const update = () => {
      const rail = railRef.current;
      const thumb = thumbRef.current;
      if (!rail || !thumb) return;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress = clamp(window.scrollY / max, 0, 1);
      const travel = rail.clientHeight - thumb.clientHeight;
      thumb.style.transform = `translate3d(0, ${progress * travel}px, 0)`;
    };
    const off = onScrollVelocity((v) => {
      spin = clamp(spin + v * 0.9, -40, 40);
    });
    const loop = () => {
      raf = requestAnimationFrame(loop);
      update();
      angle += spin;
      spin *= 0.9;
      if (logoRef.current) logoRef.current.style.transform = `rotate(${angle}deg)`;
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      off();
    };
  }, [enabled]);

  useEffect(() => {
    const rail = railRef.current;
    if (!enabled || !rail) return undefined;
    let dragging = false;
    const toY = (clientY: number, immediate: boolean) => {
      const r = rail.getBoundingClientRect();
      const p = clamp((clientY - r.top) / r.height, 0, 1);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollToTarget(p * max, immediate);
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      rail.setPointerCapture(e.pointerId);
      toY(e.clientY, false);
    };
    const onMove = (e: PointerEvent) => {
      if (dragging) toY(e.clientY, true);
    };
    const onUp = () => {
      dragging = false;
    };
    rail.addEventListener('pointerdown', onDown);
    rail.addEventListener('pointermove', onMove);
    rail.addEventListener('pointerup', onUp);
    return () => {
      rail.removeEventListener('pointerdown', onDown);
      rail.removeEventListener('pointermove', onMove);
      rail.removeEventListener('pointerup', onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={railRef}
      aria-hidden="true"
      data-cursor="drag"
      className="group fixed bottom-4 right-1.5 top-20 z-[90] w-6"
    >
      <div className="absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2 bg-[rgba(140,130,125,0.55)] transition-[width] duration-200 group-hover:w-[2px]" />
      <div ref={thumbRef} className="absolute left-0 top-0 flex h-10 w-6 items-center justify-center rounded-full bg-canvas">
        <KaosLogo ref={logoRef} className="h-7 w-auto text-red" />
      </div>
    </div>
  );
}
