import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from '../../lib/smooth-scroll';
import { BlogPost, blogImage } from '../../lib/blog';
import { hasFinePointer } from '../../lib/motion';

interface BlogRowsProps {
  posts: BlogPost[];
  readMore: string;
}

/**
 * Editorial rows. On a mouse, the post's image follows the cursor and swaps as
 * you move between rows. On touch, the image sits inside the row.
 */
export function BlogRows({ posts, readMore }: BlogRowsProps): React.ReactElement {
  const listRef = useRef<HTMLUListElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [fine, setFine] = useState(false);

  useEffect(() => {
    setFine(hasFinePointer());
  }, []);

  useEffect(() => {
    const float = floatRef.current;
    const list = listRef.current;
    if (!fine || !float || !list) return undefined;
    const x = gsap.quickTo(float, 'x', { duration: 0.6, ease: 'expo.out' });
    const y = gsap.quickTo(float, 'y', { duration: 0.6, ease: 'expo.out' });
    const r = gsap.quickTo(float, 'rotation', { duration: 0.8, ease: 'expo.out' });
    let lastX = 0;
    const onMove = (e: PointerEvent) => {
      const box = list.getBoundingClientRect();
      x(e.clientX - box.left);
      y(e.clientY - box.top);
      r((e.clientX - lastX) * 0.6);
      lastX = e.clientX;
    };
    list.addEventListener('pointermove', onMove);
    return () => list.removeEventListener('pointermove', onMove);
  }, [fine]);

  return (
    <ul ref={listRef} className="relative border-t border-line" onPointerLeave={() => setActive(null)}>
      {fine && (
        <div
          ref={floatRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-10 h-[220px] w-[300px] overflow-hidden rounded-[6px] transition-opacity duration-200 ease-out"
          style={{ opacity: active === null ? 0 : 1, marginLeft: -150, marginTop: -110 }}
        >
          {posts.map((post, i) => (
            <img
              key={post.id}
              src={blogImage(post)}
              alt=""
              width={300}
              height={220}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-300 ease-out"
              style={{ opacity: active === i ? 1 : 0, transform: active === i ? 'scale(1)' : 'scale(1.15)' }}
            />
          ))}
        </div>
      )}
      {posts.map((post, i) => (
        <li key={post.id} onPointerEnter={() => setActive(i)} className="border-b border-line">
          <Link
            to={`/blog/${post.slug}`}
            data-cursor="read"
            className="group grid gap-4 py-8 md:grid-cols-[9rem_minmax(0,1fr)_auto] md:items-baseline md:gap-10 md:py-10"
          >
            <span className="k-label text-bone-soft">
              {post.date} · {post.readTime}
            </span>
            <div className="min-w-0">
              {!fine && (
                <img
                  src={blogImage(post)}
                  alt=""
                  width={640}
                  height={360}
                  loading="lazy"
                  decoding="async"
                  className="mb-5 aspect-[16/9] w-full rounded-[6px] object-cover"
                />
              )}
              <h3 className="font-display text-[clamp(1.6rem,3.4vw,3.2rem)] font-semibold leading-[1] tracking-[-0.02em] transition-transform duration-300 ease-out group-hover:translate-x-3">
                {post.title}
              </h3>
              <p className="mt-3 max-w-2xl text-bone-soft">{post.excerpt}</p>
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-red">
              {readMore}
              <ArrowUpRight size={18} aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:rotate-45" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
