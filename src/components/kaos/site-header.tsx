import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { gsap, lockScroll, scrollToTarget } from '../../lib/smooth-scroll';
import { useLanguage, Language } from '../../contexts/LanguageContext';
import { translations } from '../../translations/translations';
import { UI } from '../../translations/ui';
import { OPEN_QUICK_DM_EVENT } from '../../lib/events';
import { CONTACT } from '../../lib/contact';
import { prefersReducedMotion } from '../../lib/motion';
import { KaosLogo } from './kaos-logo';
import { SocialLinks } from './contact-actions';

const LANGUAGES: Language[] = ['en', 'es', 'fr'];
const SECTIONS = ['home', 'work', 'services', 'about', 'blog', 'more'] as const;

/** Fixed corners: the K (home), the language switch, and the menu. */
export function SiteHeader(): React.ReactElement {
  const { language, setLanguage } = useLanguage();
  const nav = translations[language].nav;
  const ui = UI[language];
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const go = useCallback(
    (id: string) => {
      setOpen(false);
      if (location.pathname === '/') {
        scrollToTarget(id === 'home' ? 0 : `#${id}`);
      } else {
        navigate(id === 'home' ? '/' : `/#${id}`);
      }
    },
    [location.pathname, navigate],
  );

  return (
    <>
      <header className="pointer-events-none fixed left-0 right-0 top-0 z-[120] flex items-start justify-between p-3 md:p-5">
        <Link
          to="/"
          onClick={(e) => {
            if (location.pathname === '/') {
              e.preventDefault();
              go('home');
            }
          }}
          aria-label="KAOS, home"
          data-cursor="open"
          className="k-chip pointer-events-auto !px-3 hover:bg-bone hover:text-canvas"
        >
          <KaosLogo className="h-6 w-auto text-red" />
          <span className="font-display text-base font-semibold tracking-[-0.02em]">KAOS</span>
        </Link>

        <div className="pointer-events-auto flex items-center gap-2">
          <div role="group" aria-label={ui.menu.language} className="k-chip !gap-0 !px-1">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                aria-pressed={language === lang}
                className={`k-label h-9 min-w-[2.5rem] rounded-full px-2 transition-colors duration-200 ease-out ${
                  language === lang ? 'bg-red text-canvas' : 'text-bone-soft hover:text-bone'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="k-menu"
            className="k-chip hover:bg-bone hover:text-canvas"
          >
            <span className="relative block h-3 w-4" aria-hidden="true">
              <span className={`absolute left-0 h-0.5 w-4 bg-current transition-transform duration-300 ease-out ${open ? 'top-[5px] rotate-45' : 'top-0.5'}`} />
              <span className={`absolute left-0 h-0.5 w-4 bg-current transition-transform duration-300 ease-out ${open ? 'top-[5px] -rotate-45' : 'top-2'}`} />
            </span>
            {open ? ui.menu.close : ui.menu.open}
          </button>
        </div>
      </header>

      <MenuOverlay open={open} onClose={() => setOpen(false)} onGo={go} labels={nav} ui={ui} />
    </>
  );
}

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  onGo: (id: string) => void;
  labels: Record<string, string>;
  ui: (typeof UI)['en'];
}

function MenuOverlay({ open, onClose, onGo, labels, ui }: MenuOverlayProps): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) setVisible(true);
  }, [open]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !visible) return undefined;
    const reduced = prefersReducedMotion();
    const items = el.querySelectorAll('[data-menu-item]');
    if (open) {
      lockScroll(true);
      gsap.fromTo(
        el,
        { clipPath: 'circle(0% at calc(100% - 3rem) 2.5rem)' },
        { clipPath: 'circle(150% at calc(100% - 3rem) 2.5rem)', duration: reduced ? 0.01 : 0.7, ease: 'expo.out' },
      );
      gsap.fromTo(items, { yPercent: 110 }, { yPercent: 0, duration: reduced ? 0.01 : 0.8, stagger: 0.045, ease: 'expo.out', delay: 0.08 });
      (el.querySelector('[data-menu-item] a, [data-menu-item] button') as HTMLElement | null)?.focus();
    } else {
      lockScroll(false);
      gsap.to(el, {
        clipPath: 'circle(0% at calc(100% - 3rem) 2.5rem)',
        duration: reduced ? 0.01 : 0.45,
        ease: 'expo.out',
        onComplete: () => setVisible(false),
      });
    }
    return undefined;
  }, [open, visible]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!visible) return <div id="k-menu" hidden />;

  return (
    <div
      ref={ref}
      id="k-menu"
      role="dialog"
      aria-modal="true"
      aria-label={ui.menu.label}
      className="on-red fixed inset-0 z-[110] flex flex-col justify-between overflow-y-auto bg-red px-5 pb-6 pt-24 text-canvas md:px-8 md:pb-8"
    >
      <nav aria-label={ui.menu.label}>
        <ul>
          {SECTIONS.map((id) => (
            <li key={id} className="line-mask">
              <div data-menu-item>
                <button
                  type="button"
                  onClick={() => onGo(id)}
                  className="group font-display flex items-center gap-4 text-left text-[clamp(2.8rem,9vw,7.5rem)] font-semibold uppercase leading-[0.92] tracking-[-0.04em]"
                >
                  <KaosLogo className="h-[0.8em] w-0 opacity-0 transition-[width,opacity] duration-300 ease-out group-hover:w-[0.27em] group-hover:opacity-100 group-focus-visible:w-[0.27em] group-focus-visible:opacity-100" />
                  <span className="transition-transform duration-300 ease-out group-hover:translate-x-2">{labels[id]}</span>
                </button>
              </div>
            </li>
          ))}
          <li className="line-mask">
            <div data-menu-item>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  window.dispatchEvent(new CustomEvent(OPEN_QUICK_DM_EVENT));
                }}
                className="font-display mt-2 text-[clamp(1.6rem,4vw,3rem)] font-semibold uppercase leading-none tracking-[-0.02em] underline decoration-4 underline-offset-8 hover:no-underline"
              >
                {labels.quickDM}
              </button>
            </div>
          </li>
        </ul>
      </nav>
      <div className="mt-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1 text-sm font-semibold">
          <a href={`mailto:${CONTACT.email}`} className="hover:underline">
            {CONTACT.email}
          </a>
          <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
            {CONTACT.whatsappLabel}
          </a>
          <Link to="/card" onClick={onClose} className="mt-2 underline underline-offset-4 hover:no-underline">
            {ui.finale.card}
          </Link>
        </div>
        <SocialLinks className="-ml-3" />
      </div>
    </div>
  );
}
