import blogPostsData from '../data/blogPosts.json';
import blog1 from '../imgs/blog-1.webp';
import blog2 from '../imgs/blog-2.webp';
import blog3 from '../imgs/blog-3.webp';

export interface BlogPost {
  id: number;
  slug: string;
  date: string;
  title: string;
  excerpt: string;
  readTime: string;
  author: string;
  image: string;
  tags: string[];
  content: string;
}

const IMAGES: Record<string, string> = {
  'blog-1.webp': blog1,
  'blog-2.webp': blog2,
  'blog-3.webp': blog3,
};

export const BLOG_POSTS: BlogPost[] = blogPostsData as BlogPost[];

export function blogImage(post: BlogPost): string {
  return IMAGES[post.image] ?? post.image;
}

export function findPost(slug: string | undefined): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function relatedPosts(post: BlogPost, limit = 3): BlogPost[] {
  return BLOG_POSTS.filter((p) => p.slug !== post.slug && p.tags.some((tag) => post.tags.includes(tag))).slice(0, limit);
}
