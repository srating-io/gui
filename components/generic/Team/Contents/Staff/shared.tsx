'use client';

import React from 'react';
import { Td, Tooltip, Typography } from '@esmalley/react-material-ui';
import { Color } from '@esmalley/ts-utils';
import { Team } from '@srating-io/types';
import HelperGeneral from '@/components/helpers/General';

/** The raw margin, the same column in both tables. */
export const PLUS_MINUS_COLUMN: Column = { label: '+/-', key: 'plusMinus', hint: 'Points scored minus allowed in those minutes, the raw margin' };

export type SortState = { key: string; descending: boolean };

export type Column = { label: string; key: string; hint: string };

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

export const getPlayerName = (player: Team.LineupPlayer | undefined): string => (
  [player?.first_name, player?.last_name].filter(Boolean).join(' ') || 'Unknown'
);

/** Last names for a tight cell, with an initial where teammates share one. */
export const getShortNames = (players: {[player_id: string]: Team.LineupPlayer}): {[player_id: string]: string} => {
  const counts: {[last_name: string]: number} = {};
  for (const player of Object.values(players)) {
    if (player.last_name) {
      counts[player.last_name] = (counts[player.last_name] || 0) + 1;
    }
  }

  const names: {[player_id: string]: string} = {};
  for (const [player_id, player] of Object.entries(players)) {
    const { first_name, last_name } = player;
    names[player_id] = last_name && first_name && counts[last_name] > 1 ? `${first_name[0]}. ${last_name}` : (last_name || first_name || 'Unknown');
  }
  return names;
};

export const formatRating = (value: number | null) => (value === null ? '-' : value.toFixed(1));

export const formatNet = (value: number | null) => (value === null ? '-' : `${value > 0 ? '+' : ''}${value.toFixed(1)}`);

export const formatPlusMinus = (value: number) => `${value > 0 ? '+' : ''}${value}`;

export const getNetColor = (value: number | null) => {
  if (value === null || Math.abs(value) < 0.05) {
    return undefined;
  }
  return value > 0 ? HelperGeneral.getBestColor() : HelperGeneral.getWorstColor();
};

export const formatMinutes = (seconds: number) => (seconds / 60).toFixed(1);

/** A header cell that sorts the table, with an arrow on the active column and a hint on hover. */
export const SortHead = (
  { column, sort, onSort, style }:
  { column: Column; sort: SortState; onSort: (key: string) => void; style: React.CSSProperties },
) => {
  const active = sort.key === column.key;
  let arrow = '';
  if (active) {
    arrow = sort.descending ? ' ▼' : ' ▲';
  }
  return (
    <Td style = {style} onClick = {() => onSort(column.key)}>
      <Tooltip text = {column.hint}>
        <span>
          <Typography type = 'caption' style = {{ fontWeight: active ? 700 : 500 }}>
            {column.label}{arrow}
          </Typography>
        </span>
      </Tooltip>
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
