import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { gsap, scrollToTarget } from '../../lib/smooth-scroll';
import { useLanguage } from '../../contexts/LanguageContext';
import { translations } from '../../translations/translations';
import { UI } from '../../translations/ui';
import { getServicesCopy } from '../../lib/services/copy';
import { OPEN_QUICK_DM_EVENT } from '../../lib/events';
import { FOOTER_LINKS } from '../../lib/contact';
import { KaosLogo } from './kaos-logo';

interface FinaleProps {
  reduced: boolean;
}

/** Act 8. Calm. KAOS once more, one thing left to do, and the way out. */
export function Finale({ reduced }: FinaleProps): React.ReactElement {
  const { language } = useLanguage();
  const t = translations[language];
  const ui = UI[language];
  const services = getServicesCopy(language);
  const markRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced || !markRef.current) return undefined;
    const parts = markRef.current.querySelectorAll('[data-rise]');
    const tw = gsap.fromTo(
      parts,
      { yPercent: 110 },
      {
        yPercent: 0,
        duration: 1.4,
        stagger: 0.09,
        ease: 'expo.out',
        scrollTrigger: { trigger: markRef.current, start: 'top 85%', once: true },
      },
    );
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
    };
  }, [reduced]);

  return (
    <footer id="footer" className="relative overflow-hidden bg-canvas px-5 pt-24 md:px-8 md:pt-36">
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
        <p className="font-display max-w-xl text-[clamp(2rem,4.4vw,3.8rem)] font-semibold leading-[1] tracking-[-0.02em]">
          {ui.finale.line}
        </p>
        <button
          type="button"
          data-cursor="send"
          onClick={() => window.dispatchEvent(new CustomEvent(OPEN_QUICK_DM_EVENT))}
          className="k-btn group bg-red text-canvas hover:bg-bone"
        >
          {services.ctaLabel}
          <ArrowRight size={18} aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:translate-x-1" />
        </button>
      </div>

      <div
        ref={markRef}
        aria-hidden="true"
        className="font-display pointer-events-none relative z-0 mt-20 flex select-none items-end justify-center font-semibold leading-[0.78] tracking-[-0.045em] text-red md:mt-28"
        style={{ fontSize: 'min(36vw, 62svh)' }}
      >
        <span className="line-mask" style={{ paddingTop: '0.2em' }}>
          <span className="inline-block" data-rise>
            <KaosLogo className="mb-[-0.03em] mr-[0.02em] h-[0.98em] w-auto" />
          </span>
        </span>
        {['A', 'O', 'S'].map((l) => (
          <span key={l} className="line-mask" style={{ paddingInline: '0.06em', marginInline: '-0.06em' }}>
            <span className="inline-block" data-rise>
              {l}
            </span>
          </span>
        ))}
      </div>

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6 border-t border-line bg-canvas py-8 text-sm text-bone-soft md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {t.footer.rights}
        </p>
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <li>
            <Link to="/card" data-cursor="open" className="font-semibold text-bone underline decoration-red decoration-2 underline-offset-4 hover:text-red">
              {ui.finale.card}
            </Link>
          </li>
          {FOOTER_LINKS.map((link) => (
            <li key={link.label}>
              <a href={link.url} target="_blank" rel="noopener noreferrer" data-cursor="open" className="hover:text-bone">
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => scrollToTarget(0)} className="inline-flex min-h-[44px] items-center gap-1.5 hover:text-bone">
              <ArrowUp size={16} aria-hidden="true" />
              {ui.finale.top}
            </button>
          </li>
        </ul>
      </div>
    </footer>
  );
}
