import React, { useEffect, useRef } from 'react';
import { gsap } from '../../lib/smooth-scroll';
import { onScrollVelocity } from '../../lib/smooth-scroll';
import { useLanguage } from '../../contexts/LanguageContext';
import { translations } from '../../translations/translations';
import { UI } from '../../translations/ui';
import { LOGO_MASK_URL } from '../../lib/logo';
import { KaosLogo } from './kaos-logo';
import { ContactButtons, SocialLinks } from './contact-actions';
import picture from '../../imgs/about.webp';

const SKILLS = [
  'HTML5', 'CSS3', 'Tailwind', 'React', 'Javascript', 'Typescript', 'Next.js', 'Kommo', 'GoHighLevel',
  'Klaviyo', 'Metricool', 'Firebase', 'AI Agents', 'n8n', 'Chatbots', 'Automation', 'SEO', 'Branding',
];

interface AboutProps {
  reduced: boolean;
}

/**
 * Act 5. His face shows up inside the K first, then the K opens to the whole
 * photo while a red K hangs behind it like a shadow. Tools stream past at the
 * speed you scroll.
 */
export function About({ reduced }: AboutProps): React.ReactElement {
  const { language } = useLanguage();
  const t = translations[language].about;
  const th = translations[language].hero;
  const ui = UI[language];
  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (reduced || !photoRef.current || !sectionRef.current) return undefined;
    const photo = photoRef.current;
    const reveal = gsap.fromTo(
      photo,
      { '--mask': '100%' },
      {
        '--mask': '1400%',
        duration: 1.8,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: photo, start: 'top 62%', once: true },
      },
    );
    const drift = gsap.fromTo(
      shadowRef.current,
      { yPercent: 12, rotate: -14 },
      {
        yPercent: -12,
        rotate: -4,
        ease: 'none',
        scrollTrigger: { trigger: sectionRef.current, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
    const lines = sectionRef.current.querySelectorAll('[data-rise]');
    const rise = gsap.fromTo(
      lines,
      { yPercent: 105 },
      { yPercent: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 70%', once: true } },
    );
    return () => {
      [reveal, drift, rise].forEach((tw) => {
        tw.scrollTrigger?.kill();
        tw.kill();
      });
    };
  }, [reduced]);

  return (
    <section ref={sectionRef} id="about" aria-labelledby="about-title" className="relative overflow-x-clip bg-canvas pt-24 md:pt-36">
      <div className="mx-auto grid max-w-7xl gap-16 px-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-20 md:px-8">
        <div className="relative mx-auto w-full max-w-[420px] md:sticky md:top-24 md:self-start">
          <KaosLogo
            ref={shadowRef}
            className="absolute -left-[18%] top-[4%] h-[104%] w-auto text-red"
            aria-hidden="true"
          />
          <div
            ref={photoRef}
            className="k-logo-mask relative aspect-[9/16] overflow-hidden rounded-[6px]"
            style={
              {
                '--mask': reduced ? '1400%' : '100%',
                WebkitMaskImage: LOGO_MASK_URL,
                maskImage: LOGO_MASK_URL,
                WebkitMaskSize: 'auto var(--mask)',
                maskSize: 'auto var(--mask)',
                WebkitMaskPosition: '49% 44%',
                maskPosition: '49% 44%',
              } as React.CSSProperties
            }
          >
            <img
              src={picture}
              alt={th.name}
              width={900}
              height={1600}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="min-w-0">
          <h2 id="about-title" className="font-display text-[clamp(3.2rem,9vw,8.5rem)] font-semibold uppercase leading-[0.84] tracking-[-0.04em]">
            <span className="line-mask">
              <span className="inline-block" data-rise>
                {t.title}
              </span>
            </span>
          </h2>
          <p className="font-display mt-10 text-[clamp(1.5rem,2.6vw,2.3rem)] font-medium leading-[1.15] tracking-[-0.01em]">
            {t.intro}
          </p>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-bone-soft">{t.bio}</p>

          <div className="mt-14">
            <h3 className="k-label text-bone-soft">{ui.contactTitle}</h3>
            <ContactButtons tone="dark" showNumber copyLabel={th.copyEmail} copiedLabel={th.copied} className="mt-4" />
            <SocialLinks className="-ml-3 mt-3 text-bone-soft" />
          </div>

          <div className="mt-16">
            <h3 className="k-label text-bone-soft">{t.servicesTitle}</h3>
            <ul className="mt-5 grid gap-x-10 sm:grid-cols-2">
              {(Object.values(t.services) as Array<{ title: string; description: string }>).map((service) => (
                <li key={service.title} className="flex gap-4 border-t border-line py-5">
                  <KaosLogo className="mt-1 h-6 w-auto shrink-0 text-red" />
                  <div>
                    <p className="text-lg font-semibold leading-snug">{service.title}</p>
                    <p className="mt-1 text-sm text-bone-soft">{service.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-24 md:mt-36" aria-labelledby="skills-title">
        <h3 id="skills-title" className="k-label px-5 text-bone-soft md:px-8">
          {t.skillsTitle}
        </h3>
        <ul className="sr-only">
          {SKILLS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <Marquee items={SKILLS} reduced={reduced} direction={1} tone="red" />
        <Marquee items={SKILLS.slice().reverse()} reduced={reduced} direction={-1} tone="outline" />
      </div>
    </section>
  );
}

interface MarqueeProps {
  items: string[];
  reduced: boolean;
  direction: 1 | -1;
  tone: 'red' | 'outline';
}

function Marquee({ items, reduced, direction, tone }: MarqueeProps): React.ReactElement {
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || reduced) return undefined;
    let x = 0;
    let boost = 0;
    let dir: number = direction;
    let raf = 0;
    let last = performance.now();
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(row);
    const off = onScrollVelocity((v) => {
      boost = Math.min(60, Math.abs(v) * 1.6);
      if (Math.abs(v) > 0.5) dir = (v > 0 ? 1 : -1) * direction;
    });
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (!visible) return;
      const half = row.scrollWidth / 2;
      x -= dir * (60 + boost * 22) * dt;
      boost *= 0.92;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      row.style.transform = `translate3d(${x}px,0,0)`;
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      off();
    };
  }, [reduced, direction]);

  const cls =
    tone === 'red'
      ? 'bg-red text-canvas'
      : 'text-bone';

  return (
    <div className={`overflow-hidden border-y border-line py-3 md:py-4 ${cls}`} aria-hidden="true">
      <div ref={rowRef} className={`flex w-max will-change-transform ${reduced ? 'flex-wrap' : ''}`}>
        {(reduced ? items : items.concat(items)).map((skill, i) => (
          <span key={`${skill}-${i}`} className="font-display flex items-center gap-6 pr-6 text-[clamp(2rem,5vw,4.5rem)] font-semibold uppercase leading-none tracking-[-0.02em] md:gap-10 md:pr-10">
            {skill}
            <KaosLogo className={`h-[0.8em] w-auto ${tone === 'red' ? 'text-canvas' : 'text-red'}`} />
          </span>
        ))}
      </div>
    </div>
  );
}
