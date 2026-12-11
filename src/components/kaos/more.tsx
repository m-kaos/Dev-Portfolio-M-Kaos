import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { UI } from '../../translations/ui';
import { CONTACT } from '../../lib/contact';
import { hasFinePointer } from '../../lib/motion';
import musicImage from '../../imgs/music.webp';
import gameImage from '../../imgs/star-citizen.webp';

interface MoreProps {
  reduced: boolean;
}

/** Act 7. The other sides of KAOS, as two tiles that lean towards the pointer. */
export function More({ reduced }: MoreProps): React.ReactElement {
  const { language } = useLanguage();
  const ui = UI[language].more;
  const cards = [
    { id: 'music', ...ui.music, image: musicImage, url: CONTACT.musicUrl },
    { id: 'games', ...ui.games, image: gameImage, url: CONTACT.gamesUrl },
  ];

  return (
    <section id="more" aria-labelledby="more-title" className="bg-canvas px-5 pb-24 pt-16 md:px-8 md:pb-32">
      <div className="mx-auto max-w-7xl">
        <h2 id="more-title" className="k-label mb-6 text-bone-soft">
          {ui.title}
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          {cards.map((card) => (
            <TiltCard key={card.id} reduced={reduced} {...card} explore={ui.explore} />
          ))}
        </div>
        <p className="mt-10 text-center text-bone-soft">{ui.tagline}</p>
      </div>
    </section>
  );
}

interface TiltCardProps {
  title: string;
  description: string;
  image: string;
  url: string;
  explore: string;
  reduced: boolean;
}

function TiltCard({ title, description, image, url, explore, reduced }: TiltCardProps): React.ReactElement {
  const ref = useRef<HTMLAnchorElement>(null);

  const onMove = (e: React.PointerEvent) => {
    if (reduced || !hasFinePointer() || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(1000px) rotateX(${-py * 7}deg) rotateY(${px * 9}deg)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <a
      ref={ref}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="open"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="group relative block h-[56vh] min-h-[360px] overflow-hidden rounded-[6px] bg-surface transition-transform duration-300 ease-out"
    >
      <img
        src={image}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover opacity-45 grayscale transition-[opacity,transform,filter] duration-700 ease-out group-hover:scale-105 group-hover:opacity-90 group-hover:grayscale-0"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/40 to-transparent" />
      <div className="relative flex h-full flex-col justify-end p-6 md:p-8">
        <h3 className="font-display text-[clamp(2.4rem,5vw,4.5rem)] font-semibold uppercase leading-[0.9] tracking-[-0.03em]">
          {title}
        </h3>
        <p className="mt-3 max-w-md text-bone">{description}</p>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-red">
          {explore}
          <ArrowUpRight size={18} aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:rotate-45" />
        </span>
      </div>
    </a>
  );
}
