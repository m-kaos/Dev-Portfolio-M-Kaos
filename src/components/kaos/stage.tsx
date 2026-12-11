import React, { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/smooth-scroll';
import { useLanguage } from '../../contexts/LanguageContext';
import { translations } from '../../translations/translations';
import { UI } from '../../translations/ui';
import { LOGO_HEIGHT, LOGO_PATH, LOGO_WIDTH } from '../../lib/logo';
import { clamp, hasFinePointer } from '../../lib/motion';
import { CONTACT } from '../../lib/contact';
import { WORK_ITEMS } from '../../lib/work';
import { KaosLogo } from './kaos-logo';
import { ContactButtons, SocialLinks } from './contact-actions';
import type { HomeSlot, Logo3DApi, Stamp } from './logo-3d';

const Logo3D = lazy(() => import('./logo-3d'));

/** Where the zoom dives in: a point inside the thick middle of the K. */
const DIVE = { x: 13.5, y: 31 };
const LOGO_C = { x: LOGO_WIDTH / 2, y: LOGO_HEIGHT / 2 };
const MAX_STAMPS = 28;

/** Act boundaries inside the pinned stage (0..1 of its scroll). */
const EXIT_END = 0.2;
const DIVE_END = 0.86;

const WIDE_ANCHORS = [
  { ax: -0.95, ay: -0.46 },
  { ax: 1.05, ay: 0.02 },
  { ax: -0.9, ay: 0.5 },
];
const NARROW_ANCHORS = [
  { ax: 0, ay: -0.92 },
  { ax: 0, ay: 0.84 },
  { ax: 0, ay: 1.26 },
];

export const CURSOR_EVENT = 'kaos:cursor';

interface StageProps {
  /** True once the loader has handed over. */
  live: boolean;
  reduced: boolean;
}

/**
 * Acts 1 and 2 in one pinned stage. The hero sits on a red ground with a
 * throwable 3D K. Scrolling pulls the K to the centre, swaps it for a K-shaped
 * hole, and the hole grows until it swallows the screen and you are in the work.
 */
export function Stage({ live, reduced }: StageProps): React.ReactElement {
  const { language } = useLanguage();
  const t = translations[language].hero;
  const tw = translations[language].work;
  const ui = UI[language];

  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const stampsRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const holeRef = useRef<SVGGElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  const workRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<Logo3DApi | null>(null);
  const stampCount = useRef(0);
  const slammed = useRef(false);

  const [ready3D, setReady3D] = useState(false);
  const [leftHome, setLeftHome] = useState(false);
  const [stampMood, setStampMood] = useState<0 | 1 | 2>(0);
  const [mount3D, setMount3D] = useState(false);

  // Mount the 3D chunk right away; it is part of what the loader waits for.
  useEffect(() => {
    setMount3D(true);
  }, []);

  const getHome = useCallback((): HomeSlot => {
    const slot = slotRef.current;
    if (!slot) return { x: window.innerWidth / 2, y: window.innerHeight / 2, height: window.innerHeight * 0.35 };
    const r = slot.getBoundingClientRect();
    const top = stickyRef.current?.getBoundingClientRect().top ?? 0;
    return { x: r.left + r.width / 2, y: r.top - top + r.height / 2, height: r.height };
  }, []);

  // ---- stamps: the K leaves its negative wherever it hits ----------------
  const onStamp = useCallback((s: Stamp) => {
    const layer = stampsRef.current;
    if (!layer) return;
    const w = (s.height * LOGO_WIDTH) / LOGO_HEIGHT;
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('viewBox', `0 0 ${LOGO_WIDTH} ${LOGO_HEIGHT}`);
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = `position:absolute;left:${s.x - w / 2}px;top:${s.y - s.height / 2}px;width:${w}px;height:${s.height}px;transform:rotate(${s.angle}rad);overflow:visible`;
    el.innerHTML = `<path d="${LOGO_PATH}" fill="#0B0A0A"/>`;
    layer.appendChild(el);
    const first = stampCount.current === 0;
    stampCount.current += 1;
    while (layer.childElementCount > MAX_STAMPS) layer.firstElementChild?.remove();
    gsap.fromTo(el, { opacity: 0.95, scale: 1.18 }, { scale: 1, duration: 0.5, ease: 'expo.out' });
    gsap.to(el, { opacity: first ? 0.92 : 0.22, duration: first ? 0.1 : 6, delay: 0.6, ease: 'power1.out' });
    // A hit shakes the room a little.
    if (!first && stickyRef.current && !reduced) {
      gsap.fromTo(
        heroRef.current,
        { x: (Math.random() - 0.5) * 10, y: (Math.random() - 0.5) * 8 },
        { x: 0, y: 0, duration: 0.35, ease: 'elastic.out(1, 0.3)' },
      );
    }
    if (stampCount.current >= 14) setStampMood(2);
    else if (stampCount.current >= 6) setStampMood(1);
  }, [reduced]);

  const onLeaveHome = useCallback(() => setLeftHome(true), []);
  const onHover = useCallback((hovering: boolean) => {
    window.dispatchEvent(new CustomEvent(CURSOR_EVENT, { detail: hovering ? 'throw' : null }));
  }, []);

  // Slam the K in once the loader hands over and the 3D is ready.
  useEffect(() => {
    if (!live || !ready3D || slammed.current) return;
    slammed.current = true;
    if (!reduced) apiRef.current?.slam();
    const letters = heroRef.current?.querySelectorAll('[data-hero-in]');
    if (letters && !reduced) {
      gsap.fromTo(
        letters,
        { yPercent: 110 },
        { yPercent: 0, duration: 1.1, stagger: 0.06, ease: 'expo.out', delay: 0.05 },
      );
    }
  }, [live, ready3D, reduced]);

  // ---- letters run from the cursor -----------------------------------------
  useEffect(() => {
    if (reduced || !hasFinePointer()) return undefined;
    const letters = Array.from(heroRef.current?.querySelectorAll<HTMLElement>('[data-repel]') ?? []);
    const movers = letters.map((el) => ({
      el,
      x: gsap.quickTo(el, 'x', { duration: 0.6, ease: 'expo.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.6, ease: 'expo.out' }),
      r: gsap.quickTo(el, 'rotation', { duration: 0.8, ease: 'expo.out' }),
    }));
    const onMove = (e: PointerEvent) => {
      if (document.documentElement.classList.contains('k-dragging')) return;
      movers.forEach((m) => {
        const r = m.el.parentElement!.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = cx - e.clientX;
        const dy = cy - e.clientY;
        const d = Math.hypot(dx, dy);
        const radius = Math.max(r.width, r.height) * 1.1;
        const f = Math.max(0, 1 - d / radius);
        const push = f * f * r.height * 0.28;
        m.x((dx / (d || 1)) * push);
        m.y((dy / (d || 1)) * push);
        m.r((dx > 0 ? 1 : -1) * f * 9);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced, language]);

  // ---- the scroll: exit, swap, dive ----------------------------------------
  useLayoutEffect(() => {
    if (reduced) return undefined;
    const section = sectionRef.current;
    if (!section) return undefined;

    const flyers = Array.from(heroRef.current?.querySelectorAll<HTMLElement>('[data-fly]') ?? []).map((el, i) => {
      const r = el.getBoundingClientRect();
      const dx = r.left + r.width / 2 - window.innerWidth / 2;
      const dy = r.top + r.height / 2 - window.innerHeight / 2;
      const len = Math.hypot(dx, dy) || 1;
      return {
        el,
        vx: (dx / len) * (0.7 + (i % 3) * 0.25) * window.innerWidth,
        vy: (dy / len) * (0.6 + (i % 2) * 0.3) * window.innerHeight - window.innerHeight * 0.2,
        rot: (i % 2 ? 1 : -1) * (25 + i * 7),
      };
    });
    const fades = heroRef.current?.querySelectorAll<HTMLElement>('[data-fade]') ?? [];
    const words = Array.from(wordsRef.current?.children ?? []) as HTMLElement[];

    let swapped = false;
    const apply = (p: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const pe = clamp(p / EXIT_END, 0, 1);
      const ee = pe * pe;
      apiRef.current?.setPull(pe);

      flyers.forEach((f) => {
        f.el.style.transform = `translate3d(${f.vx * ee}px, ${f.vy * ee}px, 0) rotate(${f.rot * ee}deg) scale(${1 + ee * 0.6})`;
      });
      fades.forEach((el) => {
        el.style.opacity = String(1 - clamp(pe * 1.8, 0, 1));
        el.style.transform = `translate3d(0, ${-pe * 60}px, 0)`;
      });
      if (stampsRef.current) stampsRef.current.style.opacity = String(1 - pe);

      const isSwapped = p >= EXIT_END;
      if (isSwapped !== swapped) {
        swapped = isSwapped;
        if (groundRef.current) groundRef.current.style.visibility = swapped ? 'hidden' : 'visible';
        if (portalRef.current) portalRef.current.style.visibility = swapped ? 'visible' : 'hidden';
        if (canvasWrapRef.current) canvasWrapRef.current.style.visibility = swapped ? 'hidden' : 'visible';
        if (heroRef.current) heroRef.current.style.visibility = swapped ? 'hidden' : 'visible';
      }

      // The hole: starts as the K's negative at the centre, then dives.
      const home = getHome();
      const s0 = home.height / LOGO_HEIGHT;
      const pd = clamp((p - EXIT_END) / (DIVE_END - EXIT_END), 0, 1);
      const grow = Math.pow(180, pd * pd * (1.2 - 0.2 * pd));
      const s = s0 * grow;
      const fx = w / 2 + (DIVE.x - LOGO_C.x) * s0;
      const fy = h / 2 + (DIVE.y - LOGO_C.y) * s0;
      const tilt = (1 - pd) * -6;
      holeRef.current?.setAttribute(
        'transform',
        `translate(${fx} ${fy}) rotate(${tilt}) scale(${s}) translate(${-DIVE.x} ${-DIVE.y})`,
      );

      // Portal words ride the zoom outwards.
      const pw = clamp((p - EXIT_END) / 0.08, 0, 1);
      words.forEach((el, i) => {
        // Around the hole on wide screens, stacked above and below it on phones.
        const a = (w < 768 ? NARROW_ANCHORS : WIDE_ANCHORS)[i];
        const ax = a.ax * home.height;
        const ay = a.ay * home.height;
        const k = Math.pow(grow, 0.75);
        const enter = 1 - Math.pow(1 - pw, 3);
        el.style.opacity = String(enter);
        el.style.transform = `translate3d(${fx + ax * k - (1 - enter) * (i - 1) * 80}px, ${fy + ay * k}px, 0) translate(-50%, -50%) scale(${Math.pow(grow, 0.45)})`;
      });

      // Behind the hole: the work, pushing in as you fall towards it.
      if (workRef.current) {
        const z = 1.45 - 0.45 * (1 - Math.pow(1 - pd, 2));
        workRef.current.style.transform = `scale(${z})`;
      }
    };

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => apply(self.progress),
      onRefresh: (self) => apply(self.progress),
    });
    apply(0);
    return () => st.kill();
  }, [reduced, getHome, language]);


  return (
    <section
      ref={sectionRef}
      id="home"
      aria-label={`${t.name}, ${t.title}`}
      className="relative"
      style={{ height: reduced ? '100svh' : '310svh' }}
    >
      <div ref={stickyRef} className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Behind everything: the work you fall into. */}
        {!reduced && (
          <div ref={workRef} className="absolute inset-0 flex flex-col justify-center bg-canvas will-change-transform">
            <WorkTeaser title={tw.title} lead={ui.work.lead(WORK_ITEMS.length)} />
          </div>
        )}

        {/* Red layer with the K-shaped hole, shown once the K turns into it. */}
        {!reduced && (
          <div ref={portalRef} className="absolute inset-0" style={{ visibility: 'hidden' }} aria-hidden="true">
            <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
              <defs>
                <mask id="k-hole" maskUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%">
                  <rect x="-50%" y="-50%" width="200%" height="200%" fill="#fff" />
                  <g ref={holeRef}>
                    <path d={LOGO_PATH} fill="#000" />
                  </g>
                </mask>
              </defs>
              <rect width="100%" height="100%" fill="#E8221B" mask="url(#k-hole)" />
            </svg>
            <div ref={wordsRef} className="pointer-events-none absolute inset-0">
              {ui.portal.map((word, i) => (
                <span
                  key={word}
                  className="font-display absolute left-0 top-0 whitespace-nowrap text-[11vw] font-semibold uppercase leading-none text-canvas md:text-[7vw]"
                  style={{ opacity: 0 }}
                >
                  {word}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* The hero's red ground. */}
        <div ref={groundRef} className="absolute inset-0 bg-red" />

        {/* Negatives left by the K. */}
        <div ref={stampsRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />

        {/* Hero content. */}
        <div
          ref={heroRef}
          className="on-red absolute inset-0 flex flex-col px-5 pb-5 pt-20 text-canvas md:px-8 md:pb-8 md:pt-24"
        >
          <div className="flex items-start justify-between gap-6" data-fade>
            <p className="k-label">
              {t.name}
              <span className="block opacity-70">{t.location}</span>
            </p>
            <p className="k-label hidden text-right sm:block">
              {t.haru}{' '}
              <a
                href={CONTACT.salesHubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open"
                className="underline decoration-2 underline-offset-4 hover:no-underline"
              >
                SalesHub Agency
              </a>
            </p>
          </div>

          {/* KAOS, with the real K as the first letter. */}
          <div className="flex flex-1 flex-col items-center justify-center">
            <h1 className="sr-only">
              KAOS. {t.name}, {t.title}. {t.subtitle}.
            </h1>
            <div
              aria-hidden="true"
              className="font-display relative flex select-none items-end font-semibold leading-[0.78] tracking-[-0.04em]"
              style={{ fontSize: 'var(--hero-f)' }}
            >
              <span
                ref={slotRef}
                className="relative mr-[0.02em] inline-block"
                style={{ height: '0.98em', width: `${0.98 * (LOGO_WIDTH / LOGO_HEIGHT)}em`, marginBottom: '-0.04em' }}
              >
                {/* Before the 3D K arrives (or without WebGL) the flat K holds the slot. */}
                {!ready3D && <KaosLogo className="absolute inset-0 h-full w-full text-canvas" />}
                <span data-fade className="pointer-events-none absolute -top-8 left-full ml-3 whitespace-nowrap">
                  <span
                    className={`k-label block transition-opacity duration-300 ${leftHome && stampMood === 0 ? 'opacity-0' : 'opacity-100'}`}
                    style={{ fontSize: 'max(11px, 0.034em)' }}
                  >
                    {stampMood === 2 ? ui.stamps.many : stampMood === 1 ? ui.stamps.some : hasFinePointer() ? ui.hint.throw : ui.hint.throwTouch}
                  </span>
                </span>
              </span>
              {['A', 'O', 'S'].map((letter) => (
                <span key={letter} className="line-mask" style={{ paddingInline: '0.06em', marginInline: '-0.06em' }} data-fly>
                  <span className="inline-block" data-hero-in>
                    <span className="inline-block will-change-transform" data-repel>
                      {letter}
                    </span>
                  </span>
                </span>
              ))}
            </div>
            <p
              data-fly
              className="font-display mt-6 text-center text-[clamp(1.35rem,3.4vw,3rem)] font-semibold uppercase leading-[0.95] tracking-[-0.02em] md:mt-8"
            >
              <span className="line-mask">
                <span className="inline-block" data-hero-in>
                  {t.title}
                </span>
              </span>
              <span className="line-mask">
                <span className="inline-block" data-hero-in>
                  {t.subtitle}
                </span>
              </span>
            </p>
          </div>

          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between" data-fade>
            <p className="max-w-xl text-[0.8rem] font-medium leading-snug md:text-[0.95rem]">
              {t.description} <strong className="font-semibold">{t.techList}</strong>{' '}
              <strong className="font-semibold">{t.marketingTools}</strong> {t.andTheirApis} {t.specializing}{' '}
              <strong className="font-semibold">{t.aiWorkflows}</strong> <strong className="font-semibold">{t.chatbots}</strong>{' '}
              {t.customAgents} <strong className="font-semibold">{t.n8n}</strong>
              <span className="mt-2 block sm:hidden">
                {t.haru}{' '}
                <a href={CONTACT.salesHubUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  SalesHub Agency
                </a>
              </span>
            </p>
            <div className="flex flex-col items-start gap-2 md:items-end">
              <ContactButtons tone="red" copyLabel={t.copyEmail} copiedLabel={t.copied} />
              <SocialLinks className="-ml-3 md:-mr-3 md:ml-0" />
            </div>
          </div>
        </div>

        {/* The physical K. */}
        <div ref={canvasWrapRef} className="pointer-events-none absolute inset-0">
          {mount3D && (
            <Suspense fallback={null}>
              <Logo3D
                surfaceRef={stickyRef}
                getHome={getHome}
                apiRef={apiRef}
                onStamp={onStamp}
                onLeaveHome={onLeaveHome}
                onHover={onHover}
                onReady={() => setReady3D(true)}
                reduced={reduced}
              />
            </Suspense>
          )}
        </div>
      </div>
    </section>
  );
}

/** What waits on the other side of the K: the work, already moving. */
function WorkTeaser({ title, lead }: { title: string; lead: string }): React.ReactElement {
  const thumbs = WORK_ITEMS.filter((w) => w.thumbnail);
  const rows = [thumbs.slice(0, 8), thumbs.slice(7).concat(thumbs.slice(0, 1))];
  return (
    <div className="relative flex h-full flex-col justify-center gap-[3vh] overflow-hidden py-[8vh]">
      {rows.map((row, r) => (
        <div key={r} className="flex w-max gap-[1.6vw]" style={{ animation: `k-drift ${48 + r * 10}s linear infinite ${r ? 'reverse' : ''}` }}>
          {row.concat(row).map((item, i) => (
            <img
              key={`${item.id}-${i}`}
              src={item.thumbnail}
              alt=""
              width={800}
              height={500}
              decoding="async"
              className="h-[22vh] w-auto rounded-[6px] object-cover opacity-50 grayscale"
            />
          ))}
        </div>
      ))}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
        <h2 className="font-display text-[clamp(3rem,12vw,13rem)] font-semibold uppercase leading-[0.85] tracking-[-0.04em] text-bone">
          {title}
        </h2>
        <p className="mt-5 max-w-md text-base text-bone md:text-lg">{lead}</p>
      </div>
    </div>
  );
}
