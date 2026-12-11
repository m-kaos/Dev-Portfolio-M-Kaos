import React, { useEffect, useRef } from 'react';
import { gsap } from '../lib/smooth-scroll';
import { useLanguage } from '../contexts/LanguageContext';
import { UI } from '../translations/ui';
import { BLOG_POSTS } from '../lib/blog';
import { prefersReducedMotion } from '../lib/motion';
import { BlogRows } from '../components/kaos/blog-rows';
import { Finale } from '../components/kaos/finale';
import { KaosLogo } from '../components/kaos/kaos-logo';

export default function BlogIndex(): React.ReactElement {
  const { language } = useLanguage();
  const ui = UI[language];
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !titleRef.current) return;
    gsap.fromTo(titleRef.current.querySelectorAll('[data-rise]'), { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out' });
  }, []);

  return (
    <>
      <main id="main" className="bg-canvas px-5 pb-24 pt-32 md:px-8 md:pt-44">
        <div className="mx-auto max-w-7xl">
          <h1
            ref={titleRef}
            className="font-display flex flex-wrap items-end gap-x-4 text-[clamp(3rem,11vw,10rem)] font-semibold uppercase leading-[0.84] tracking-[-0.045em]"
          >
            <span className="line-mask">
              <span className="inline-block" data-rise>
                <KaosLogo className="mb-[-0.04em] h-[0.9em] w-auto text-red" />
              </span>
            </span>
            {ui.blog.allPosts.split(' ').map((word, i) => (
              <span key={`${word}-${i}`} className="line-mask">
                <span className="inline-block" data-rise>
                  {word}
                </span>
              </span>
            ))}
          </h1>
          <div className="mt-16">
            <BlogRows posts={BLOG_POSTS} readMore={ui.blog.readMore} />
          </div>
        </div>
      </main>
      <Finale reduced={prefersReducedMotion()} />
    </>
  );
}
