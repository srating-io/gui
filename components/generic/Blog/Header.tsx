'use client';

import { Dates } from '@esmalley/ts-utils';
import { Typography, useTheme } from '@esmalley/react-material-ui';

import type { BlogPostMeta } from '@/lib/blog';

const AVATAR_SIZE = 32;

const formatDate = (iso: string) => Dates.format(Dates.parse(iso), 'M j, Y');

const Dot = () => <span aria-hidden = 'true' style = {{ margin: '0 6px' }}>·</span>;

/**
 * Title, deck and byline for a post. The title lives in frontmatter only, so markdown bodies start
 * at their first paragraph or `##`.
 */
const Header = ({ post }: { post: BlogPostMeta }) => {
  const theme = useTheme();

  return (
    <header style = {{ marginBottom: 24 }}>
      <Typography type = 'h4' style = {{ marginBottom: 8 }}>{post.title}</Typography>
      {
        post.excerpt ?
          <Typography type = 'subtitle1' style = {{ marginBottom: 16, color: theme.text.secondary }}>{post.excerpt}</Typography> :
          ''
      }
      <div style = {{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {
          post.author.picture ?
            <img
              src = {post.author.picture}
              alt = ''
              width = {AVATAR_SIZE}
              height = {AVATAR_SIZE}
              style = {{ borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
            /> :
            ''
        }
        <div style = {{ minWidth: 0 }}>
          <Typography type = 'body2' style = {{ lineHeight: 1.3 }}>{post.author.name}</Typography>
          <Typography type = 'caption' style = {{ display: 'block', lineHeight: 1.3, color: theme.text.secondary }}>
            <time dateTime = {post.date}>{formatDate(post.date)}</time>
            {
              post.updated ?
                <><Dot />Updated <time dateTime = {post.updated}>{formatDate(post.updated)}</time></> :
                ''
            }
            <Dot />{post.readingMinutes} min read
          </Typography>
        </div>
      </div>
    </header>
  );
};

export default Header;
