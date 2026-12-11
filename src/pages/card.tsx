import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from '../lib/smooth-scroll';
import { useLanguage, Language } from '../contexts/LanguageContext';
import { translations } from '../translations/translations';
import { UI } from '../translations/ui';
import { CONTACT, SOCIALS } from '../lib/contact';
import { SKILLS } from '../lib/skills';
import { WORK_ITEMS } from '../lib/work';
import { hasFinePointer, prefersReducedMotion } from '../lib/motion';
import { KaosLogo } from '../components/kaos/kaos-logo';
import { useCopyEmail } from '../components/kaos/contact-actions';

const LANGUAGES: Language[] = ['en', 'es', 'fr'];
/** Rows a list may take before it trails off with an ellipsis. */
const LIST_ROWS = 12;
/** Five columns: who, how to reach him, what he does, with what, for whom. */
const GRID = 'md:grid-cols-[minmax(0,1.7fr)_minmax(0,1.05fr)_minmax(0,1.15fr)_minmax(0,0.8fr)_minmax(0,1.2fr)]';

type Cell = React.ReactNode;

const sentences = (text: string): string[] => text.split(/(?<=[.!?])\s+/).filter(Boolean);

function capped(items: Cell[]): Cell[] {
  if (items.length <= LIST_ROWS) return items;
  return [...items.slice(0, LIST_ROWS), <span className="text-bone-soft">… +{items.length - LIST_ROWS}</span>];
}

/** Live clock in Monterrey, so you know if he is awake. */
function useLocalTime(): string {
  const format = useMemo(
    () =>
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'America/Monterrey',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    [],
  );
  const [now, setNow] = useState(() => format.format(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setNow(format.format(new Date())), 1000);
    return () => window.clearInterval(id);
  }, [format]);
  return now;
}

const linkCls = 'transition-colors duration-150 hover:text-red focus-visible:text-red';

/**
 * Business card mode. Not a card: an index sheet. One screen of hairline rows,
 * everything about him in five columns, and KAOS bleeding off the bottom edge.
 */
export default function CardPage(): React.ReactElement {
  const { language, setLanguage } = useLanguage();
  const tr = translations[language];
  const ui = UI[language].card;
  const time = useLocalTime();
  const [copied, copyEmail] = useCopyEmail();
  const rootRef = useRef<HTMLElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  const columns = useMemo<Cell[][]>(() => {
    const bio = sentences(tr.about.bio);
    const about: Cell[] = [
      <strong className="font-semibold text-bone">{tr.hero.name}</strong>,
      tr.hero.title,
      tr.hero.subtitle,
      null,
      ...sentences(tr.about.intro),
      null,
      bio[bio.length - 1],
    ];
    const contact: Cell[] = [
      <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer" data-cursor="open" className={linkCls}>
        {CONTACT.whatsappLabel}
      </a>,
      <button type="button" onClick={copyEmail} title={ui.copy} data-cursor="open" className={`${linkCls} text-left`}>
        {copied ? <span className="text-red">{tr.hero.copied}</span> : CONTACT.email}
      </button>,
      null,
      tr.hero.location,
      <span className="tabular-nums">
        {time} <span className="text-bone-soft">{ui.time}</span>
      </span>,
      null,
      ...SOCIALS.map((s) => (
        <a href={s.url} target="_blank" rel="noopener noreferrer" data-cursor="open" className={linkCls}>
          {s.label}
        </a>
      )),
    ];
    const services: Cell[] = Object.values(tr.about.services).map((s) => s.title);
    const stack: Cell[] = capped(SKILLS);
    const work: Cell[] = capped(
      WORK_ITEMS.map((w) => (
        <a href={w.url} target="_blank" rel="noopener noreferrer" data-cursor="open" className={linkCls}>
          {w.title}
        </a>
      )),
    );
    return [about, contact, services, stack, work];
  }, [tr, ui, time, copied, copyEmail]);

  const labels = [ui.about, ui.contact, ui.services, ui.stack, ui.work];
  const rowCount = Math.max(...columns.map((c) => c.length));

  // Entrance: hairlines draw left to right, text rises row by row, KAOS climbs out of the floor.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo('[data-line]', { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'expo.inOut', stagger: 0.035 });
      gsap.fromTo('[data-txt]', { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.012, delay: 0.25 });
      gsap.fromTo('[data-rise]', { yPercent: 105 }, { yPercent: 0, duration: 1.5, ease: 'expo.out', stagger: 0.08, delay: 0.45 });
    }, root);
    return () => ctx.revert();
  }, []);

  // KAOS takes exactly the room the sheet leaves: as wide as the screen allows, as tall as what is left,
  // with the K standing on the bottom edge and a sliver bleeding off it. Measured in layout, before any
  // entrance transform, and positioned with `top` so the animations never skew the numbers.
  useLayoutEffect(() => {
    const word = wordRef.current;
    const root = rootRef.current;
    const k = word?.querySelector('svg');
    if (!word || !root || !k) return undefined;
    word.style.fontSize = '100px';
    word.style.top = '0px';
    const wordBox = word.getBoundingClientRect();
    const perPx = wordBox.width / 100;
    const kBox = k.getBoundingClientRect();
    const kHeight = kBox.height / 100;
    const kSink = (kBox.bottom - wordBox.bottom) / 100;
    const fit = () => {
      const desktop = window.innerWidth >= 768;
      let size = (window.innerWidth - (desktop ? 64 : 40)) / perPx;
      if (desktop) {
        const sheet = Array.from(root.querySelectorAll<HTMLElement>('[data-sheet]')).find((el) => el.offsetParent);
        const top = sheet ? sheet.getBoundingClientRect().bottom - root.getBoundingClientRect().top : 0;
        size = Math.min(size, (root.clientHeight - top - 20) / (kHeight * 0.95));
      }
      size = Math.max(48, size);
      word.style.fontSize = `${size}px`;
      word.style.top = desktop ? `${size * (kHeight * 0.05 - kSink)}px` : '0px';
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [rowCount]);

  // A, O and S stand up taller under the pointer (they sit lower than the K, so there is room).
  useEffect(() => {
    const mark = markRef.current;
    if (!mark || prefersReducedMotion() || !hasFinePointer()) return undefined;
    const letters = Array.from(mark.querySelectorAll<HTMLElement>('[data-stretch]'));
    const setters = letters.map((el) => gsap.quickTo(el, 'scaleY', { duration: 0.6, ease: 'expo.out' }));
    const onMove = (e: PointerEvent) => {
      letters.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        setters[i](1 + Math.max(0, 0.16 - d * 0.5));
      });
    };
    const onLeave = () => setters.forEach((set) => set(1));
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const txt = (cell: Cell, wrap: boolean) => (
    <span className={`block overflow-hidden ${wrap ? '' : 'whitespace-nowrap'}`}>
      <span data-txt className={`block ${wrap ? '' : 'truncate'}`}>
        {cell ?? ' '}
      </span>
    </span>
  );

  const line = <span data-line aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px origin-left bg-line" />;

  return (
    <main ref={rootRef} id="main" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-canvas text-[14px] leading-[1.35] text-bone md:h-[100svh]">
      <h1 className="sr-only">
        {ui.title}: {tr.hero.name}
      </h1>

      {/* Header row */}
      <header className={`relative grid grid-cols-[1fr_auto] items-center gap-x-6 px-5 py-4 md:px-8 md:py-5 ${GRID}`}>
        <Link to="/" data-cursor="open" aria-label={ui.back} className="flex items-start gap-1 font-semibold">
          {txt(
            <span className="inline-flex items-start">
              <span className="font-display tracking-[-0.02em]">KAOS</span>
              <KaosLogo className="ml-0.5 mt-[-0.1em] h-[0.9em] w-auto text-red" />
            </span>,
            false,
          )}
        </Link>
        {labels.slice(1).map((l, i) => (
          <span key={l} className="k-label hidden text-bone-soft md:block">
            {i === labels.length - 2 ? (
              <span className="flex items-center justify-between gap-4">
                {txt(l, false)}
                <Controls language={language} setLanguage={setLanguage} back={ui.back} />
              </span>
            ) : (
              txt(l, false)
            )}
          </span>
        ))}
        <span className="md:hidden">
          <Controls language={language} setLanguage={setLanguage} back={ui.back} />
        </span>
        {line}
      </header>

      {/* Desktop: one sheet, row by row */}
      <div role="table" aria-label={ui.title} data-sheet className="relative hidden md:block">
        <div role="row" className="sr-only">
          {labels.map((l) => (
            <span role="columnheader" key={l}>
              {l}
            </span>
          ))}
        </div>
        {Array.from({ length: rowCount }, (_, r) => (
          <div key={r} role="row" className={`group relative grid gap-x-6 px-8 py-[5px] transition-colors duration-150 hover:bg-bone/[0.03] ${GRID}`}>
            {columns.map((col, c) => (
              <span key={c} role="cell" className={c === 0 ? 'text-bone' : 'text-bone/85'}>
                {txt(col[r] ?? null, c === 0)}
              </span>
            ))}
            {line}
          </div>
        ))}
      </div>

      {/* Mobile: the same sheet, one column at a time */}
      <div data-sheet className="relative md:hidden">
        {columns.map((col, c) => (
          <section key={labels[c]} aria-label={labels[c]}>
            {c > 0 && (
              <h2 className="k-label relative px-5 pb-2 pt-7 text-red">
                {txt(labels[c], false)}
                {line}
              </h2>
            )}
            {col
              .filter((cell) => cell !== null)
              .map((cell, r) => (
                <div key={r} className="relative px-5 py-[6px]">
                  {txt(cell, true)}
                  {line}
                </div>
              ))}
          </section>
        ))}
      </div>

      {/* KAOS, bleeding off the floor */}
      <div
        ref={markRef}
        aria-hidden="true"
        className="font-display pointer-events-none relative mt-auto flex select-none items-end justify-center pt-10 font-semibold leading-[0.74] tracking-[-0.05em] md:absolute md:inset-x-0 md:bottom-0 md:pt-0"
      >
        <span ref={wordRef} className="relative flex items-end" style={{ fontSize: '30vw' }}>
        <span className="line-mask" style={{ paddingTop: '0.2em' }}>
          <span className="inline-block" data-rise>
            <span className="inline-block text-red">
              <KaosLogo className="mb-[-0.03em] mr-[0.02em] h-[0.98em] w-auto" />
            </span>
          </span>
        </span>
        {['A', 'O', 'S'].map((l) => (
          <span key={l} className="line-mask" style={{ paddingInline: '0.06em', marginInline: '-0.06em', paddingTop: '0.2em' }}>
            <span className="inline-block" data-rise>
              <span className="inline-block origin-bottom" data-stretch>
                {l}
              </span>
            </span>
          </span>
        ))}
        </span>
      </div>
    </main>
  );
}

interface ControlsProps {
  language: Language;
  setLanguage: (l: Language) => void;
  back: string;
}

function Controls({ language, setLanguage, back }: ControlsProps): React.ReactElement {
  return (
    <span className="flex items-center gap-3 normal-case tracking-normal">
      <span className="flex gap-2 font-mono text-[12px] uppercase">
        {LANGUAGES.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLanguage(l)}
            aria-pressed={language === l}
            className={`min-h-[32px] px-0.5 transition-colors ${language === l ? 'text-red' : 'text-bone-soft hover:text-bone'}`}
          >
            {l}
          </button>
        ))}
      </span>
      <Link to="/" data-cursor="open" aria-label={back} title={back} className="text-[16px] text-bone transition-colors hover:text-red">
        ←
      </Link>
    </span>
  );
}
