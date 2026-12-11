import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { gsap, ScrollTrigger } from '../../lib/smooth-scroll';
import { useLanguage } from '../../contexts/LanguageContext';
import { SERVICE_CATALOG, SERVICE_CATEGORY_ORDER } from '../../lib/services/catalog';
import { formatPrice, getServicesCopy } from '../../lib/services/copy';
import type { ServiceCategoryId } from '../../lib/services/types';
import { OPEN_QUICK_DM_EVENT } from '../../lib/events';
import { KaosLogo } from './kaos-logo';

interface ServicesMenuProps {
  reduced: boolean;
}

/**
 * Act 4. The price list as a menu: big category switch, rows that stagger in,
 * a row turns red under the pointer. A giant K turns slowly behind it.
 */
export function ServicesMenu({ reduced }: ServicesMenuProps): React.ReactElement {
  const { language } = useLanguage();
  const copy = getServicesCopy(language);
  const [active, setActive] = useState<ServiceCategoryId>('web');
  const sectionRef = useRef<HTMLElement>(null);
  const markRef = useRef<SVGSVGElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const rows = useMemo(
    () =>
      SERVICE_CATALOG.filter((entry) => entry.category === active).map((entry) => ({
        id: entry.id,
        ...copy.services[entry.id],
        ...formatPrice(entry.price, language, copy),
      })),
    [active, copy, language],
  );

  useEffect(() => {
    if (reduced || !markRef.current || !sectionRef.current) return undefined;
    const tween = gsap.fromTo(
      markRef.current,
      { rotate: -24, yPercent: -10 },
      {
        rotate: 18,
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: sectionRef.current, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
    const head = sectionRef.current.querySelectorAll('[data-rise]');
    const rise = gsap.fromTo(
      head,
      { yPercent: 105 },
      {
        yPercent: 0,
        duration: 1.1,
        stagger: 0.08,
        ease: 'expo.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 70%', once: true },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      rise.scrollTrigger?.kill();
      rise.kill();
    };
  }, [reduced]);

  // The row list changes height with the category; pinned acts below must re-measure.
  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 50);
    return () => window.clearTimeout(id);
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const n = SERVICE_CATEGORY_ORDER.length;
    const next = SERVICE_CATEGORY_ORDER[(index + (e.key === 'ArrowRight' ? 1 : n - 1)) % n];
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-title"
      className="relative overflow-hidden bg-canvas px-5 pb-28 pt-32 md:px-8 md:pb-40 md:pt-44"
    >
      <KaosLogo
        ref={markRef}
        className="pointer-events-none absolute -right-[8vw] top-[6%] h-[90%] w-auto text-surface"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl">
        <h2
          id="services-title"
          className="font-display text-[clamp(3.5rem,13vw,12rem)] font-semibold uppercase leading-[0.82] tracking-[-0.045em]"
        >
          <span className="line-mask">
            <span className="inline-block" data-rise>
              {copy.title}
            </span>
          </span>
        </h2>
        <p className="mt-8 max-w-xl text-lg text-bone-soft md:text-xl">{copy.lead}</p>

        <div
          role="tablist"
          aria-label={copy.title}
          className="mt-14 flex flex-wrap gap-x-6 gap-y-2 border-b border-line pb-4 md:gap-x-10"
        >
          {SERVICE_CATEGORY_ORDER.map((id, i) => {
            const selected = id === active;
            return (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[id] = el;
                }}
                role="tab"
                id={`services-tab-${id}`}
                aria-selected={selected}
                aria-controls={`services-panel-${id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={`font-display relative min-h-[44px] text-[clamp(1.4rem,3vw,2.4rem)] font-semibold tracking-[-0.02em] transition-colors duration-200 ease-out ${
                  selected ? 'text-red' : 'text-bone-soft hover:text-bone'
                }`}
              >
                {copy.categories[id].label}
                <sup className="k-label ml-1 align-top text-[0.6rem]">
                  {SERVICE_CATALOG.filter((e) => e.category === id).length}
                </sup>
              </button>
            );
          })}
        </div>

        <p className="mt-6 text-bone-soft">{copy.categories[active].blurb}</p>

        <ul
          key={active}
          role="tabpanel"
          id={`services-panel-${active}`}
          aria-labelledby={`services-tab-${active}`}
          className="mt-6"
        >
          {rows.map((row, index) => (
            <li
              key={row.id}
              className="animate-row-in group relative -mx-3 border-b border-line px-3 py-5 transition-colors duration-200 ease-out [@media(hover:hover)_and_(pointer:fine)]:hover:bg-red [@media(hover:hover)_and_(pointer:fine)]:hover:text-canvas"
              style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
            >
              <div className="flex items-baseline gap-4">
                <h3 className="font-display min-w-0 text-[clamp(1.25rem,2.4vw,2rem)] font-semibold leading-tight tracking-[-0.015em]">
                  {row.name}
                </h3>
                <span aria-hidden="true" className="hidden flex-1 translate-y-[-0.35rem] border-b-2 border-dotted border-line group-hover:border-canvas/40 sm:block" />
                <p className="ml-auto flex shrink-0 items-baseline gap-1.5 font-mono tabular-nums">
                  <span className="text-lg md:text-2xl">{row.amount}</span>
                  {row.qualifier ? <span className="k-label opacity-80">{row.qualifier}</span> : null}
                </p>
              </div>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-bone-soft group-hover:text-canvas md:text-base">
                {row.note}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-14 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-md">
            <p className="text-bone">{copy.ctaNote}</p>
            <p className="mt-2 text-sm text-bone-soft">{copy.currencyNote}</p>
          </div>
          <button
            type="button"
            data-cursor="send"
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_QUICK_DM_EVENT))}
            className="k-btn group bg-red text-canvas hover:bg-bone"
          >
            {copy.ctaLabel}
            <ArrowRight size={18} aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
}
