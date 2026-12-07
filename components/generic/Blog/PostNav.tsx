'use client';

import Link from 'next/link';

import { Typography, useTheme } from '@esmalley/react-material-ui';

import type { BlogPostMeta } from '@/lib/blog';

const Side = ({ post, label, align }: { post: BlogPostMeta | null; label: string; align: 'left' | 'right' }) => {
  const theme = useTheme();

  // keep the empty slot so a lone "newer" link still sits on the right
  if (!post) {
    return <div style = {{ flex: 1 }} />;
  }

  return (
    <Link href = {`/blog/${post.id}`} style = {{ flex: 1, minWidth: 0, textAlign: align, textDecoration: 'none' }}>
      <Typography type = 'caption' style = {{ display: 'block', color: theme.text.secondary }}>{label}</Typography>
      <Typography type = 'body2' style = {{ color: theme.link.primary }}>{post.title}</Typography>
    </Link>
  );
};

const PostNav = ({ newer, older }: { newer: BlogPostMeta | null; older: BlogPostMeta | null }) => {
  const theme = useTheme();

  if (!newer && !older) {
    return null;
  }

  return (
    <nav
      aria-label = 'More posts'
      style = {{
        display: 'flex',
        gap: 16,
        marginTop: 32,
        paddingTop: 16,
        borderTop: `1px solid ${theme.grey[theme.mode === 'dark' ? 800 : 300]}`,
      }}
    >
      <Side post = {older} label = '← Older' align = 'left' />
      <Side post = {newer} label = 'Newer →' align = 'right' />
    </nav>
  );
};

export default PostNav;
