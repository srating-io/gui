'use client';

import { Paper, Typography, useTheme } from '@esmalley/react-material-ui';

/** A picture of the live site, for the parts that cannot run on frozen data. */
const Shot = (
  { src, alt, caption, width, height, maxWidth = 760 }:
  { src: string; alt: string; caption: string; width: number; height: number; maxWidth?: number },
) => {
  const theme = useTheme();

  return (
    <figure style = {{ gridColumn: '1 / -1', margin: 0, maxWidth }}>
      <Paper style = {{ padding: 0, overflow: 'hidden' }}>
        <img src = {src} alt = {alt} width = {width} height = {height} loading = 'lazy' style = {{ display: 'block', width: '100%', height: 'auto' }} />
      </Paper>
      <figcaption style = {{ marginTop: 6 }}>
        <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{caption}</Typography>
      </figcaption>
    </figure>
  );
};

export default Shot;
