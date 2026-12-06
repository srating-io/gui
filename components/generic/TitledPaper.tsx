'use client';

import React from 'react';
import { Paper, Typography } from '@esmalley/react-material-ui';

/**
 * A Paper with its icon and title sitting above it rather than inside.
 */
const TitledPaper = (
  {
    icon,
    title,
    children,
    style,
    paperStyle,
  }:
  {
    icon: React.ReactNode;
    title: string;
    children: React.ReactNode;
    style?: React.CSSProperties;
    paperStyle?: React.CSSProperties;
  },
) => {
  return (
    <div style = {style}>
      <div style = {{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
        <span style = {{ display: 'flex', marginRight: 5 }}>{icon}</span>
        <Typography type = 'subtitle2'>{title}</Typography>
      </div>
      <Paper elevation = {3} style = {{ padding: 16, textAlign: 'left', ...paperStyle }}>
        {children}
      </Paper>
    </div>
  );
};

export default TitledPaper;
