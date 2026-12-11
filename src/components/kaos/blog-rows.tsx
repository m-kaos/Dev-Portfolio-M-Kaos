import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { BlogPost } from '../../lib/blog';

interface BlogRowsProps {
  posts: BlogPost[];
  readMore: string;
}

/** Editorial rows, type only. Each post's image lives inside the post. */
export function BlogRows({ posts, readMore }: BlogRowsProps): React.ReactElement {
  return (
    <ul className="border-t border-line">
      {posts.map((post) => (
        <li key={post.id} className="border-b border-line">
          <Link
            to={`/blog/${post.slug}`}
            data-cursor="read"
            className="group grid gap-4 py-8 md:grid-cols-[9rem_minmax(0,1fr)_auto] md:items-baseline md:gap-10 md:py-10"
          >
            <span className="k-label text-bone-soft">
              {post.date} · {post.readTime}
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[clamp(1.6rem,3.4vw,3.2rem)] font-semibold leading-[1] tracking-[-0.02em] transition-[transform,color] duration-300 ease-out group-hover:translate-x-3 group-hover:text-red">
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
