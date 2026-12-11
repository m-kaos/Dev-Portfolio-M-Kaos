import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { UI } from '../../translations/ui';
import { BLOG_POSTS } from '../../lib/blog';
import { BlogRows } from './blog-rows';

/** Act 6. Reading pace: the latest posts as editorial rows. */
export function Journal(): React.ReactElement {
  const { language } = useLanguage();
  const ui = UI[language];
  return (
    <section id="blog" aria-labelledby="blog-title" className="bg-canvas px-5 pb-24 pt-32 md:px-8 md:pb-32 md:pt-44">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <h2 id="blog-title" className="font-display text-[clamp(2.8rem,8vw,7rem)] font-semibold uppercase leading-[0.85] tracking-[-0.04em]">
            {ui.blog.latest}
          </h2>
          <Link to="/blog" data-cursor="open" className="k-btn group border-2 border-line text-bone hover:border-bone">
            {ui.blog.viewAll}
            <ArrowRight size={18} aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:translate-x-1" />
          </Link>
        </div>
        <BlogRows posts={BLOG_POSTS.slice(0, 3)} readMore={ui.blog.readMore} />
      </div>
    </section>
  );
}
