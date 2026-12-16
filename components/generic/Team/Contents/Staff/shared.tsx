'use client';

import React from 'react';
import { Td, Typography, useTheme } from '@esmalley/react-material-ui';
import { Color } from '@esmalley/ts-utils';
import { Team } from '@srating-io/types';
import HelperGeneral from '@/components/helpers/General';

export type SortState = { key: string; descending: boolean };

/** The table styles the scouting report uses, so the staff tables read the same. */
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

/** The superscript season rank the box score puts before a name, best to worst. */
export const PlayerRank = ({ player }: { player: Team.LineupPlayer | undefined }) => {
  if (!player || !player.rank) {
    return null;
  }
  return (
    <span style = {{
      verticalAlign: 'super',
      fontSize: 10,
      marginRight: 4,
      color: player.rank_max ? Color.lerpColor(HelperGeneral.getBestColor(), HelperGeneral.getWorstColor(), player.rank / player.rank_max) : undefined,
    }}>{player.rank}</span>
  );
};

export const getPlayerName = (player: Team.LineupPlayer | undefined, short = false): string => {
  if (!player) {
    return 'Unknown';
  }
  if (short) {
    return player.last_name || player.first_name || 'Unknown';
  }
  return [player.first_name, player.last_name].filter(Boolean).join(' ') || 'Unknown';
};

export const formatRating = (value: number | null) => (value === null ? '-' : value.toFixed(1));

export const formatNet = (value: number | null) => (value === null ? '-' : `${value > 0 ? '+' : ''}${value.toFixed(1)}`);

export const getNetColor = (value: number | null) => {
  if (value === null || Math.abs(value) < 0.05) {
    return undefined;
  }
  return value > 0 ? HelperGeneral.getBestColor() : HelperGeneral.getWorstColor();
};

export const formatMinutes = (seconds: number) => (seconds / 60).toFixed(1);

/** A header cell that sorts the table, with an arrow on the active column. */
export const SortHead = (
  { label, sortKey, sort, onSort, style }:
  { label: string; sortKey: string; sort: SortState; onSort: (key: string) => void; style: React.CSSProperties },
) => {
  const active = sort.key === sortKey;
  let arrow = '';
  if (active) {
    arrow = sort.descending ? ' ▼' : ' ▲';
  }
  return (
    <Td style = {style} onClick = {() => onSort(sortKey)}>
      <Typography type = 'caption' style = {{ fontWeight: active ? 700 : 500 }}>
        {label}{arrow}
      </Typography>
    </Td>
  );
};

/** Sort rows by a numeric key, nulls last either way. */
export const sortRows = <T, >(rows: T[], sort: SortState, getValue: (row: T, key: string) => number | null): T[] => {
  return [...rows].sort((a, b) => {
    const left = getValue(a, sort.key);
    const right = getValue(b, sort.key);
    if (left === null && right === null) {
      return 0;
    }
    if (left === null) {
      return 1;
    }
    if (right === null) {
      return -1;
    }
    return sort.descending ? right - left : left - right;
  });
};
