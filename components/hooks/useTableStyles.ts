'use client';

import React from 'react';
import { useTheme } from '@esmalley/react-material-ui';

/** The table styles the scouting report uses, so other dense tables read the same. */
export const useTableStyles = () => {
  const theme = useTheme();
  return {
    headStyle: {
      padding: '4px 6px',
      whiteSpace: 'nowrap',
      backgroundColor: theme.mode === 'light' ? theme.grey[200] : theme.grey[900],
      cursor: 'pointer',
      userSelect: 'none',
    } as React.CSSProperties,
    cellStyle: { padding: '6px', whiteSpace: 'nowrap' } as React.CSSProperties,
    clickableStyle: {
      '&:hover td': {
        backgroundColor: theme.mode === 'light' ? theme.info.light : theme.info.dark,
      },
      '&:hover': {
        cursor: 'pointer',
      },
    },
    getStripe: (index: number) => {
      if (theme.mode === 'light') {
        return index % 2 === 0 ? theme.grey[200] : theme.grey[300];
      }
      return index % 2 === 0 ? theme.grey[800] : theme.grey[900];
    },
  };
};
