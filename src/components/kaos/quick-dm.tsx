import React, { useEffect, useRef, useState } from 'react';
import { X, Send } from 'lucide-react';
import { gsap, lockScroll } from '../../lib/smooth-scroll';
import { useLanguage } from '../../contexts/LanguageContext';
import { translations } from '../../translations/translations';
import { UI } from '../../translations/ui';
import { OPEN_QUICK_DM_EVENT } from '../../lib/events';
import { prefersReducedMotion } from '../../lib/motion';
import { KaosLogo } from './kaos-logo';

const ENDPOINT = 'https://n8n.m-kaos.com/webhook/contact-form';

/**
 * Quick DM, restyled: a red sheet that slides up from the bottom. Opens from
 * anywhere through OPEN_QUICK_DM_EVENT. Same webhook and fields as before.
 */
export function QuickDM(): React.ReactElement | null {
  const { language } = useLanguage();
  const t = translations[language].quickDM;
  const ui = UI[language];
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onOpen = () => {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener(OPEN_QUICK_DM_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_QUICK_DM_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    lockScroll(true);
    const reduced = prefersReducedMotion();
    if (sheetRef.current) {
      gsap.fromTo(sheetRef.current, { yPercent: 100 }, { yPercent: 0, duration: reduced ? 0.01 : 0.6, ease: 'expo.out' });
    }
    firstRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lockScroll(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => {
    const done = () => {
      setOpen(false);
      returnFocus.current?.focus?.({ preventScroll: true });
    };
    if (sheetRef.current && !prefersReducedMotion()) {
      gsap.to(sheetRef.current, { yPercent: 100, duration: 0.35, ease: 'expo.out', onComplete: done });
    } else {
      done();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, timestamp: new Date().toISOString() }),
      });
      if (response.ok) {
        setShowSuccess(true);
        setName('');
        setEmail('');
        setMessage('');
        setTimeout(() => {
          setShowSuccess(false);
          close();
        }, 2000);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  if (!open) return null;

  const field =
    'w-full border-0 border-b-2 border-canvas/40 bg-transparent px-0 py-3 text-lg text-canvas placeholder:text-canvas/55 focus:border-canvas focus:outline-none focus:ring-0 disabled:opacity-50';

  return (
    <div className="fixed inset-0 z-[150]" role="dialog" aria-modal="true" aria-labelledby="quick-dm-title">
      <button type="button" aria-label={ui.menu.close} onClick={close} className="absolute inset-0 bg-canvas/70" />
      <div
        ref={sheetRef}
        className="on-red absolute bottom-0 left-0 right-0 max-h-[92svh] overflow-y-auto rounded-t-[18px] bg-red px-5 pb-8 pt-6 text-canvas md:left-auto md:right-5 md:top-5 md:bottom-5 md:w-[min(560px,92vw)] md:rounded-[18px] md:px-8"
      >
        <div className="flex items-center justify-between">
          <h2 id="quick-dm-title" className="font-display flex items-center gap-3 text-4xl font-semibold uppercase tracking-[-0.03em]">
            <KaosLogo className="h-9 w-auto" />
            {t.title}
          </h2>
          <button type="button" onClick={close} aria-label={ui.menu.close} className="grid h-11 w-11 place-items-center rounded-full bg-canvas text-bone transition-transform duration-200 ease-out hover:rotate-90">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {showSuccess && (
          <p role="status" className="mt-6 rounded-[8px] bg-canvas px-4 py-3 text-center font-semibold text-bone">
            {t.success}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <label className="block">
            <span className="k-label">{t.name}</span>
            <input ref={firstRef} type="text" value={name} onChange={(e) => setName(e.target.value)} required disabled={isSending} placeholder={t.namePlaceholder} className={field} />
          </label>
          <label className="block">
            <span className="k-label">{t.email}</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={isSending} placeholder={t.emailPlaceholder} className={field} />
          </label>
          <label className="block">
            <span className="k-label">{t.message}</span>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} required disabled={isSending} rows={4} placeholder={t.messagePlaceholder} className={`${field} resize-none`} />
          </label>
          <button type="submit" disabled={isSending} data-cursor="send" className="k-btn w-full bg-canvas text-bone hover:bg-bone hover:text-canvas disabled:opacity-60">
            <Send size={18} aria-hidden="true" />
            {isSending ? t.sending : t.send}
          </button>
        </form>
      </div>
    </div>
  );
}
