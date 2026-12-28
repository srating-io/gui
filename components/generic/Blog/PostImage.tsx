'use client';

import { useTheme } from '@esmalley/react-material-ui';

/**
 * An image in a post: `![alt](/static/images/blog/<slug>/<name>.webp "caption")`.
 * No parentheses in the caption: the markdown compiler ends the image at the first one.
 */
const PostImage = ({ src, alt, title }: { src?: string; alt?: string; title?: string }) => {
  const theme = useTheme();

  // spans, because markdown nests images in a <p>, where a <figure> is invalid and breaks hydration
  return (
    <span style = {{ display: 'block', margin: '16px 0', textAlign: 'center' }}>
      <img
        src = {src}
        alt = {alt || ''}
        style = {{
          display: 'block',
          margin: '0 auto',
          maxWidth: '100%',
          maxHeight: 420,
          border: `1px solid ${theme.grey[theme.mode === 'dark' ? 800 : 300]}`,
          borderRadius: 8,
        }}
      />
      {title ? <span style = {{ display: 'block', marginTop: 6, fontSize: 13, color: theme.text.secondary }}>{title}</span> : ''}
    </span>
  );
};

export default PostImage;
