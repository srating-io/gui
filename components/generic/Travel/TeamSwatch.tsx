'use client';

import React from 'react';
import { useTheme } from '@esmalley/react-material-ui';

/** A team's line in a legend, ringed so a dark team color still shows on the dark paper. */
const TeamSwatch = ({ color, style }: { color: string; style?: React.CSSProperties }) => {
  const theme = useTheme();

  return (
    <span style = {{
      display: 'inline-block', flexShrink: 0, width: 14, height: 4, borderRadius: 2, backgroundColor: color, marginRight: 6, boxShadow: `0 0 0 1px ${theme.grey[500]}`, ...style,
    }} />
  );
};

export default TeamSwatch;
