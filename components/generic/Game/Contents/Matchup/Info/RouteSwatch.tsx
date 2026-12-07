'use client';

import React from 'react';
import { useTheme } from '@esmalley/react-material-ui';
import { Color } from '@esmalley/ts-utils';

/**
 * A team color tinted toward the text color until it clears 3:1 against the surface, the contrast
 * floor for graphics, so a navy team still reads as a line on the dark card and a gold one on light.
 */
export const getLegibleColor = (color: string, surface: string, dark: boolean): string => {
  const surfaceRgb = Color.hexToRgb(surface);
  let legible = color;

  for (let step = 1; step <= 8 && Color.getContrastRatio(Color.hexToRgb(legible), surfaceRgb) < 3; step++) {
    legible = dark ? Color.lighten(color, step / 10) : Color.darken(color, step / 10);
  }

  return legible;
};

/** A team's line in a legend, ringed so a dark team color still shows on the dark paper. */
const RouteSwatch = ({ color, style }: { color: string; style?: React.CSSProperties }) => {
  const theme = useTheme();

  return (
    <span style = {{
      display: 'inline-block', flexShrink: 0, width: 14, height: 4, borderRadius: 2, backgroundColor: color, marginRight: 6, boxShadow: `0 0 0 1px ${theme.grey[500]}`, ...style,
    }} />
  );
};

export default RouteSwatch;
