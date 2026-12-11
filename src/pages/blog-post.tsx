import React, { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft } from 'lucide-react';
import { gsap } from '../lib/smooth-scroll';
import { useLanguage } from '../contexts/LanguageContext';
import { UI } from '../translations/ui';
import { blogImage, findPost, relatedPosts } from '../lib/blog';
import { prefersReducedMotion } from '../lib/motion';
import { BlogRows } from '../components/kaos/blog-rows';
import { Finale } from '../components/kaos/finale';
import { KaosLogo } from '../components/kaos/kaos-logo';

export default function BlogPostPage(): React.ReactElement {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useLanguage();
  const ui = UI[language];
  const post = findPost(slug);
  const headRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!post || prefersReducedMotion() || !headRef.current) return;
    gsap.fromTo(headRef.current.querySelectorAll('[data-rise]'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.07, ease: 'expo.out' });
    gsap.fromTo('[data-cover]', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'expo.inOut', delay: 0.15 });
  }, [post]);

  if (!post) {
    return (
      <main id="main" className="flex min-h-[100svh] flex-col items-center justify-center gap-8 bg-canvas px-5 text-center">
        <KaosLogo className="h-40 w-auto text-red" />
        <p className="font-display text-3xl font-semibold">{ui.blog.notFound}</p>
        <Link to="/blog" className="k-btn bg-red text-canvas hover:bg-bone">
          <ArrowLeft size={18} aria-hidden="true" />
          {ui.blog.allPosts}
        </Link>
      </main>
    );
  }

  const related = relatedPosts(post);

  return (
    <>
      <main id="main" className="bg-canvas pb-24">
        <article>
          <header ref={headRef} className="mx-auto max-w-4xl px-5 pt-28 md:px-8 md:pt-40">
            <Link to="/blog" data-rise className="k-label inline-flex min-h-[44px] items-center gap-2 text-bone-soft hover:text-bone">
              <ArrowLeft size={16} aria-hidden="true" />
              {ui.blog.back}
            </Link>
            <p data-rise className="k-label mt-6 text-red">
              {post.date} · {post.readTime} · {post.author}
            </p>
            <h1 data-rise className="font-display mt-5 text-[clamp(2.4rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.03em]">
              {post.title}
            </h1>
            <p data-rise className="mt-6 max-w-2xl text-xl text-bone-soft">
              {post.excerpt}
            </p>
            <ul data-rise className="mt-6 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <li key={tag} className="k-label rounded-full border border-line px-3 py-1.5 text-bone-soft">
                  {tag}
                </li>
              ))}
            </ul>
          </header>

          <div className="mx-auto mt-12 max-w-6xl px-5 md:px-8">
            <img
              data-cover
              src={blogImage(post)}
              alt=""
              width={1024}
              height={1024}
              decoding="async"
              className="aspect-[16/8] w-full rounded-[6px] object-cover"
            />
          </div>

          <div className="k-prose mx-auto mt-16 max-w-3xl px-5 md:px-8">
            <ReactMarkdown
              components={{
                a: ({ href, children }) => (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                ),
              }}
            >
              {post.content}
            </ReactMarkdown>
          </div>
        </article>

        {related.length > 0 && (
          <section aria-labelledby="related-title" className="mx-auto mt-24 max-w-7xl px-5 md:px-8">
            <h2 id="related-title" className="font-display mb-8 text-4xl font-semibold uppercase tracking-[-0.03em] md:text-6xl">
              {ui.blog.related}
            </h2>
            <BlogRows posts={related} readMore={ui.blog.readMore} />
          </section>
        )}
      </main>
      <Finale reduced={prefersReducedMotion()} />
    </>
  );
}
