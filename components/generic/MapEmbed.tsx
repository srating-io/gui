'use client';

import React from 'react';
import { useTheme } from '@esmalley/react-material-ui';

/**
 * A Google Maps iframe. The src comes from HelperLocation, which picks the keyed or keyless form.
 */
const MapEmbed = (
  {
    src,
    title,
    height = 280,
    borderRadius = 4,
  }:
  {
    src: string;
    title: string;
    height?: number;
    borderRadius?: number | string;
  },
) => {
  const theme = useTheme();

  return (
    <iframe
      src = {src}
      title = {title}
      width = '100%'
      height = {height}
      loading = 'lazy'
      referrerPolicy = 'no-referrer-when-downgrade'
      allowFullScreen
      style = {{ border: 0, borderRadius, display: 'block', backgroundColor: theme.grey[300] }}
    />
  );
};

export default MapEmbed;
