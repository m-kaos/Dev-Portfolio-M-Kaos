import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { gsap } from '../lib/smooth-scroll';
import { useLanguage } from '../contexts/LanguageContext';
import { translations } from '../translations/translations';
import { UI } from '../translations/ui';
import { CONTACT } from '../lib/contact';
import { hasFinePointer, prefersReducedMotion } from '../lib/motion';
import { KaosLogo } from '../components/kaos/kaos-logo';
import { ContactButtons, SocialLinks } from '../components/kaos/contact-actions';

/**
 * Business card mode. One screen, no scroll: a red card that leans towards
 * the pointer and flips to show every way to reach him.
 */
export default function CardPage(): React.ReactElement {
  const { language } = useLanguage();
  const t = translations[language].hero;
  const ui = UI[language];
  const [flipped, setFlipped] = useState(false);
  const tiltRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const el = tiltRef.current;
    if (!el || prefersReducedMotion()) return undefined;
    gsap.fromTo(el, { y: 80, rotateX: 40, opacity: 0 }, { y: 0, rotateX: 0, opacity: 1, duration: 1.2, ease: 'expo.out' });
    if (!hasFinePointer()) return undefined;
    const rx = gsap.quickTo(el, 'rotateX', { duration: 0.8, ease: 'expo.out' });
    const ry = gsap.quickTo(el, 'rotateY', { duration: 0.8, ease: 'expo.out' });
    const onMove = (e: PointerEvent) => {
      const px = e.clientX / window.innerWidth - 0.5;
      const py = e.clientY / window.innerHeight - 0.5;
      rx(-py * 16);
      ry(px * 20);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    if (!flipRef.current) return;
    gsap.to(flipRef.current, {
      rotateY: flipped ? 180 : 0,
      duration: prefersReducedMotion() ? 0.01 : 0.9,
      ease: 'expo.out',
    });
  }, [flipped]);

  return (
    <main id="main" className="relative flex h-[100svh] flex-col overflow-hidden bg-canvas">
      <img
        src="/kaos/render.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <div className="pointer-events-none absolute inset-0 bg-canvas/40" aria-hidden="true" />

      <div className="relative flex flex-1 items-center justify-center px-5 pt-16" style={{ perspective: '1400px' }}>
        <div ref={tiltRef} className="relative" style={{ transformStyle: 'preserve-3d' }}>
          <div
            ref={flipRef}
            role="button"
            tabIndex={0}
            aria-pressed={flipped}
            aria-label={ui.card.flip}
            data-cursor="flip"
            onClick={() => setFlipped((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFlipped((v) => !v);
              }
            }}
            className="relative aspect-[5/8] w-[min(84vw,380px)] rounded-[14px] md:aspect-[7/4] md:w-[min(78vw,720px)]"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Front */}
            <div
              className="on-red absolute inset-0 overflow-hidden rounded-[14px] bg-red p-6 text-canvas shadow-[0_40px_80px_-20px_rgba(0,0,0,0.7)] md:p-9"
              style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
            >
              <KaosLogo className="absolute -bottom-[8%] -right-[4%] h-[92%] w-auto text-canvas md:-bottom-[14%] md:h-[118%]" />
              <div className="relative flex h-full flex-col justify-between">
                <p className="font-display flex items-end text-5xl font-semibold leading-none tracking-[-0.04em] md:text-6xl">
                  <KaosLogo className="mb-[-0.04em] mr-[0.02em] h-[0.98em] w-auto" />
                  AOS
                </p>
                <div className="max-w-[70%]">
                  <h1 className="font-display text-2xl font-semibold leading-[1.02] tracking-[-0.02em] md:text-4xl">{t.name}</h1>
                  <p className="mt-3 text-sm font-semibold md:text-base">
                    {t.title}
                    <br />
                    {t.subtitle}
                  </p>
                  <p className="k-label mt-3">{t.location}</p>
                </div>
              </div>
            </div>

            {/* Back */}
            <div
              className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[14px] border border-line bg-surface p-6 text-bone shadow-[0_40px_80px_-20px_rgba(0,0,0,0.7)] md:p-9"
              style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              onClick={(e) => {
                // Buttons and links on the back should not flip the card.
                if ((e.target as Element).closest('a,button')) e.stopPropagation();
              }}
            >
              <div className="flex items-start justify-between">
                <KaosLogo className="h-14 w-auto text-red" />
                <span className="k-label text-bone-soft">{t.location}</span>
              </div>
              <div className="space-y-1">
                <a href={`mailto:${CONTACT.email}`} className="font-display block text-xl font-semibold tracking-[-0.01em] hover:text-red md:text-3xl">
                  {CONTACT.email}
                </a>
                <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-display block text-xl font-semibold tracking-[-0.01em] hover:text-red md:text-3xl">
                  {CONTACT.whatsappLabel}
                </a>
              </div>
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <ContactButtons tone="dark" copyLabel={t.copyEmail} copiedLabel={t.copied} />
                <SocialLinks className="-ml-3 text-bone-soft md:-mr-3 md:ml-0" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative flex items-center justify-between gap-4 px-5 pb-5 md:px-8 md:pb-7">
        <Link to="/" data-cursor="open" className="k-chip hover:bg-bone hover:text-canvas">
          <ArrowLeft size={16} aria-hidden="true" />
          {ui.card.back}
        </Link>
        <button type="button" onClick={() => setFlipped((v) => !v)} className="k-chip hover:bg-bone hover:text-canvas">
          <RefreshCw size={16} aria-hidden="true" />
          {ui.card.flip}
        </button>
      </div>
    </main>
  );
}
