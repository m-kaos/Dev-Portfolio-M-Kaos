import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SiGithub, SiX, SiLinkedin, SiInstagram, SiWhatsapp } from 'react-icons/si';
import { Copy, Check } from 'lucide-react';
import { CONTACT, SOCIALS, SocialId } from '../../lib/contact';

type IconType = React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;

const ICONS: Record<SocialId, IconType> = {
  github: SiGithub as IconType,
  x: SiX as IconType,
  linkedin: SiLinkedin as IconType,
  instagram: SiInstagram as IconType,
};

export const WhatsappIcon = SiWhatsapp as IconType;

export function useCopyEmail(): [boolean, () => void] {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = useCallback(() => {
    const done = () => {
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(CONTACT.email).then(done, done);
    } else {
      done();
    }
  }, []);
  return [copied, copy];
}

interface ButtonsProps {
  copyLabel: string;
  copiedLabel: string;
  /** 'red' sits on the red ground (black buttons), 'dark' on the canvas. */
  tone: 'red' | 'dark';
  showNumber?: boolean;
  className?: string;
}

export function ContactButtons({ copyLabel, copiedLabel, tone, showNumber, className = '' }: ButtonsProps): React.ReactElement {
  const [copied, copy] = useCopyEmail();
  const primary =
    tone === 'red'
      ? 'bg-canvas text-bone hover:bg-bone hover:text-canvas'
      : 'bg-red text-canvas hover:bg-bone';
  const secondary =
    tone === 'red'
      ? 'border-2 border-canvas text-canvas hover:bg-canvas hover:text-red'
      : 'border-2 border-line text-bone hover:border-bone';

  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <a
        href={CONTACT.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="open"
        className={`k-btn ${primary}`}
      >
        <WhatsappIcon className="h-[18px] w-[18px]" aria-hidden />
        {showNumber ? CONTACT.whatsappLabel : 'WhatsApp'}
      </a>
      <button type="button" onClick={copy} className={`k-btn ${secondary}`} aria-live="polite">
        {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        {copied ? copiedLabel : copyLabel}
      </button>
    </div>
  );
}

export function SocialLinks({ className = '', iconClass = 'h-5 w-5' }: { className?: string; iconClass?: string }): React.ReactElement {
  return (
    <ul className={`flex items-center gap-1 ${className}`}>
      {SOCIALS.map((s) => {
        const Icon = ICONS[s.id];
        return (
          <li key={s.id}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              data-cursor="open"
              className="grid h-11 w-11 place-items-center rounded-full transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:rotate-[-8deg]"
            >
              <Icon className={iconClass} aria-hidden />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
