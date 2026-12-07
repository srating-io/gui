'use client';

import Link from 'next/link';

import { Dates } from '@esmalley/ts-utils';
import { Typography, useTheme } from '@esmalley/react-material-ui';

import type { BlogPostMeta } from '@/lib/blog';

/**
 * Every post, newest first: where the capped sidebar sends you, and one page a crawler can read
 * every post's link from.
 */
const PostList = ({ posts }: { posts: BlogPostMeta[] }) => {
  const theme = useTheme();

  return (
    <div>
      <Typography type = 'h4' style = {{ marginBottom: 24 }}>All posts</Typography>
      {posts.map((post) => (
        <article key = {post.id} style = {{ marginBottom: 24 }}>
          <Link href = {`/blog/${post.id}`} style = {{ textDecoration: 'none' }}>
            <Typography type = 'h6' style = {{ color: theme.link.primary }}>{post.title}</Typography>
          </Link>
          <Typography type = 'caption' style = {{ display: 'block', marginBottom: 4, color: theme.text.secondary }}>
            <time dateTime = {post.date}>{Dates.format(Dates.parse(post.date), 'M j, Y')}</time> · {post.readingMinutes} min read
          </Typography>
          {post.excerpt ? <Typography type = 'body2'>{post.excerpt}</Typography> : ''}
        </article>
      ))}
    </div>
  );
};

export default PostList;
