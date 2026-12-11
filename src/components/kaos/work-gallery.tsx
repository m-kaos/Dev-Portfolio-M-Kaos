import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, ScrollTrigger } from '../../lib/smooth-scroll';
import { useLanguage } from '../../contexts/LanguageContext';
import { translations } from '../../translations/translations';
import { UI } from '../../translations/ui';
import { WORK_ITEMS, WorkItem, domainOf } from '../../lib/work';
import { clamp } from '../../lib/motion';
import { KaosLogo } from './kaos-logo';

const PAN_RATIO = 0.8;

interface WorkGalleryProps {
  reduced: boolean;
}

/**
 * Act 3. Sixteen real projects on a rail. Vertical scroll drives a horizontal
 * pan (1:1), cards lean with scroll speed and their screenshots wipe open as
 * they come in from the right.
 */
export function WorkGallery({ reduced }: WorkGalleryProps): React.ReactElement {
  const { language } = useLanguage();
  const t = translations[language].work;
  const ui = UI[language];
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  useLayoutEffect(() => {
    if (reduced) return undefined;
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return undefined;

    const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-card]'));
    const shots = cards.map((c) => c.querySelector<HTMLElement>('[data-shot]'));
    const skewTo = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'expo.out' });
    let distance = 0;
    let lastIndex = -1;

    const measure = () => {
      distance = Math.max(0, track.scrollWidth - window.innerWidth);
      // The rail moves a little faster than the wheel: sixteen projects, no padding.
      section.style.height = `${window.innerHeight + distance * PAN_RATIO}px`;
    };
    measure();

    const apply = (progress: number, velocity: number) => {
      const x = -distance * progress;
      gsap.set(track, { x });
      skewTo(clamp(velocity / -260, -7, 7));
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
      const vw = window.innerWidth;
      let index = 0;
      cards.forEach((card, i) => {
        const left = card.offsetLeft + x;
        const enter = clamp((vw - left) / (vw * 0.45), 0, 1);
        const shot = shots[i];
        if (shot) shot.style.clipPath = `inset(0 0 0 ${(1 - enter) * 100}%)`;
        if (left < vw * 0.5) index = i;
      });
      if (index !== lastIndex) {
        lastIndex = index;
        setCurrent(index);
      }
    };

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${distance * PAN_RATIO}`,
      invalidateOnRefresh: true,
      onRefreshInit: measure,
      onUpdate: (self) => apply(self.progress, self.getVelocity()),
      onRefresh: (self) => apply(self.progress, 0),
    });
    // Settle the lean when scrolling stops.
    const settle = window.setInterval(() => {
      if (Math.abs(st.getVelocity()) < 20) skewTo(0);
    }, 120);
    apply(0, 0);
    return () => {
      window.clearInterval(settle);
      st.kill();
      section.style.height = '';
    };
  }, [reduced]);

  if (reduced) {
    return (
      <section id="work" aria-labelledby="work-title" className="bg-canvas px-5 py-24 md:px-8">
        <h2 id="work-title" className="font-display text-6xl font-semibold uppercase tracking-[-0.03em] md:text-8xl">
          {t.title}
        </h2>
        <p className="mt-4 text-bone-soft">{ui.work.lead(WORK_ITEMS.length)}</p>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {WORK_ITEMS.map((item, i) => (
            <WorkCard key={item.id} item={item} index={i} label={t.viewProject} noPreview={ui.work.noPreview} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="work" aria-labelledby="work-title" className="relative bg-canvas">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="pointer-events-none absolute left-5 right-5 top-20 flex items-baseline justify-between md:left-8 md:right-8 md:top-24">
          <span className="k-label text-bone-soft">{t.title}</span>
          <span className="k-label text-bone-soft tabular-nums" aria-hidden="true">
            {WORK_ITEMS[current]?.title}
          </span>
        </div>

        <div ref={trackRef} className="flex w-max items-center gap-[6vw] pl-5 pr-[12vw] will-change-transform md:gap-[3vw] md:pl-8" data-cursor="drag">
          <div className="flex w-[82vw] shrink-0 flex-col justify-center md:w-[34vw]">
            <h2 id="work-title" className="font-display text-[clamp(3.2rem,9vw,9rem)] font-semibold uppercase leading-[0.85] tracking-[-0.04em]">
              {t.title}
            </h2>
            <p className="mt-6 max-w-sm text-lg text-bone-soft">{ui.work.lead(WORK_ITEMS.length)}</p>
          </div>
          {WORK_ITEMS.map((item, i) => (
            <div key={item.id} data-card className="w-[82vw] shrink-0 md:w-[31vw] md:min-w-[400px]">
              <WorkCard item={item} index={i} label={t.viewProject} noPreview={ui.work.noPreview} />
            </div>
          ))}
          <div className="flex w-[60vw] shrink-0 items-center justify-center md:w-[30vw]" aria-hidden="true">
            <KaosLogo className="h-[46vh] w-auto text-red" />
          </div>
        </div>

        <div className="absolute bottom-6 left-5 right-5 h-px bg-line md:bottom-8 md:left-8 md:right-8" aria-hidden="true">
          <div ref={barRef} className="h-full origin-left bg-red" style={{ transform: 'scaleX(0)' }} />
        </div>
      </div>
    </section>
  );
}

interface WorkCardProps {
  item: WorkItem;
  index: number;
  label: string;
  noPreview: string;
}

function WorkCard({ item, index, label, noPreview }: WorkCardProps): React.ReactElement {
  const [failed, setFailed] = useState(false);
  const domain = domainOf(item.url);
  const hasShot = item.thumbnail && !failed;

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="open"
      aria-label={`${item.title}, ${label}`}
      className="group block"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-[6px] bg-surface" data-shot>
        {hasShot ? (
          <img
            src={item.thumbnail}
            alt={`${item.title} homepage`}
            width={800}
            height={500}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover object-left-top grayscale-[0.35] transition-[transform,filter] duration-500 ease-out group-hover:scale-[1.04] group-hover:grayscale-0"
          />
        ) : (
          <div className="flex h-full w-full items-end justify-between bg-red p-5 text-canvas">
            <div>
              <span className="k-label block opacity-80">{noPreview}</span>
              <span className="font-mono text-sm">{domain}</span>
            </div>
            <KaosLogo className="h-[80%] w-auto" />
          </div>
        )}
        <span className="k-label absolute left-3 top-3 rounded-full bg-canvas/85 px-2.5 py-1 text-bone">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <h3 className="font-display text-[clamp(1.7rem,2.6vw,2.6rem)] font-semibold leading-[0.95] tracking-[-0.02em]">
          {item.title}
        </h3>
        <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line transition-[background-color,border-color,transform] duration-200 ease-out group-hover:rotate-45 group-hover:border-red group-hover:bg-red group-hover:text-canvas">
          <ArrowUpRight size={18} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 max-w-[34rem] text-[0.95rem] leading-relaxed text-bone-soft">{item.description}</p>
      <p className="k-label mt-3 text-bone-soft">
        <span className="text-red">{item.date}</span> · {domain}
      </p>
    </a>
  );
}
