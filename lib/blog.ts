import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import type { Metadata } from 'next';

const postsDirectory = path.join(process.cwd(), 'blog');

/** How many posts the sidebar lists before handing off to the all posts page. */
export const SIDEBAR_LIMIT = 8;

/** A typical silent reading speed; posts here are short, so this only needs to be roughly right. */
const WORDS_PER_MINUTE = 230;

export type BlogAuthor = {
  name: string;
  picture: string;
};

export type BlogPostMeta = {
  id: string;
  title: string;
  excerpt: string;
  /** ISO string, the publish date. */
  date: string;
  /** ISO string, set in frontmatter only when a post is substantially revised. */
  updated?: string;
  author: BlogAuthor;
  readingMinutes: number;
};

export type BlogPost = BlogPostMeta & {
  content: string;
};

// gray-matter parses unquoted yaml dates into Date objects, quoted ones stay strings
const toIso = (value: unknown): string | undefined => {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return (typeof value === 'string' && value ? value : undefined);
};

const readPost = (fileName: string): BlogPost | null => {
  const id = fileName.replace(/\.md$/, '');
  const { data, content } = matter(fs.readFileSync(path.join(postsDirectory, fileName), 'utf8'));

  const date = toIso(data.date);

  // a post without a date is a draft: it has nowhere to sort to
  if (!date) {
    return null;
  }

  const words = content.split(/\s+/).filter(Boolean).length;

  return {
    id,
    title: data.title || id,
    excerpt: data.excerpt || '',
    date,
    updated: toIso(data.updated),
    author: {
      name: data.author?.name || 'srating.io',
      picture: data.author?.picture || '',
    },
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    content,
  };
};

/**
 * Every published post, newest first.
 */
export function getAllPosts(): BlogPost[] {
  return fs.readdirSync(postsDirectory)
    .filter((fileName) => fileName.endsWith('.md'))
    .map(readPost)
    .filter((post): post is BlogPost => post !== null)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- content is dropped, not read
const toMeta = ({ content, ...meta }: BlogPost): BlogPostMeta => meta;

export function getPost(id: string): BlogPost | null {
  return getAllPosts().find((post) => post.id === id) || null;
}

export function getLastPost(): BlogPost | null {
  return getAllPosts()[0] || null;
}

export function getPostMetas(): BlogPostMeta[] {
  return getAllPosts().map(toMeta);
}

export function getSidebarPosts(limit = SIDEBAR_LIMIT): { posts: BlogPostMeta[]; total: number } {
  const posts = getPostMetas();
  return { posts: posts.slice(0, limit), total: posts.length };
}

/** Every blog page lists the feed, since a page's `alternates` replaces rather than merges. */
export const BLOG_FEED_ALTERNATE = {
  'application/rss+xml': [{ url: '/blog/rss.xml', title: 'srating.io blog' }],
};

/**
 * Page metadata for a post at `/blog/{id}`; /blog reuses it so the latest post has one canonical.
 */
export function getPostPageMetadata(post: BlogPostMeta): Metadata {
  const url = `/blog/${post.id}`;

  return {
    title: `sRating | Blog | ${post.title}`,
    description: post.excerpt,
    alternates: {
      canonical: url,
      types: BLOG_FEED_ALTERNATE,
    },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      url,
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      authors: [post.author.name],
    },
    twitter: {
      card: 'summary',
      title: post.title,
      description: post.excerpt,
    },
  };
}

/**
 * The posts either side of `id` in publish order, for the links at the foot of a post.
 */
export function getAdjacentPosts(id: string): { newer: BlogPostMeta | null; older: BlogPostMeta | null } {
  const posts = getPostMetas();
  const index = posts.findIndex((post) => post.id === id);

  if (index === -1) {
    return { newer: null, older: null };
  }

  return {
    newer: posts[index - 1] || null,
    older: posts[index + 1] || null,
  };
}
