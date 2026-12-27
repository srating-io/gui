'use client';

import React, { useMemo, useState } from 'react';
import { Table, Tbody, Td, Thead, Tr, Typography, useTheme } from '@esmalley/react-material-ui';
import { Objector, Style } from '@esmalley/ts-utils';
import ExpandLessIcon from '@esmalley/react-material-icons/ExpandLess';
import ExpandMoreIcon from '@esmalley/react-material-icons/ExpandMore';
import { Team } from '@srating-io/types';
import Url from '@/components/helpers/Url';
import { combine, getOnOff, getPlusMinus, getPossessions, getRatings, LineupRow, LineupSize } from '@/components/helpers/Lineup';
import { useNavigation } from '@/components/hooks/useNavigation';
import {
  Column, formatMinutes, formatNet, formatPlusMinus, formatRating, getNetColor, getShortNames, PlayerRank, PLUS_MINUS_COLUMN, SortHead, SortState, sortRows,
} from './shared';
import Breakdown from './Breakdown';
import { useTableStyles } from '@/components/hooks/useTableStyles';

const getValue = (row: LineupRow, key: string): number | null => {
  if (key === 'minutes') {
    return row.seconds;
  }
  if (key === 'plusMinus') {
    return getPlusMinus(row);
  }
  const ratings = getRatings(row);
  return ratings[key as keyof typeof ratings];
};

const COLUMNS: Column[] = [
  { label: 'Min', key: 'minutes', hint: 'Minutes on the floor together' },
  PLUS_MINUS_COLUMN,
  { label: 'Offense', key: 'ortg', hint: 'Points scored per 100 possessions' },
  { label: 'Defense', key: 'drtg', hint: 'Points allowed per 100 possessions. Lower is better.' },
  { label: 'Net', key: 'net', hint: 'Points scored minus allowed per 100 possessions. Not adjusted for opponent or teammates.' },
];

/**
 * Every combination of the chosen size that shared the floor. Names link to the player; the row
 * itself is several players, so it opens a breakdown of those minutes instead.
 */
const Lineups = (
  { players, stints, size, minPossessions, sport }:
  { players: {[player_id: string]: Team.LineupPlayer}; stints: Team.LineupStint[]; size: LineupSize; minPossessions: number; sport: string },
) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { headStyle: baseHeadStyle, cellStyle: baseCellStyle, clickableStyle, getStripe } = useTableStyles();
  // tighter than the other tables, or the longest names run into Min on a phone
  const headStyle = { ...baseHeadStyle, padding: '4px' };
  const cellStyle = { ...baseCellStyle, padding: '6px 4px' };
  const [sort, setSort] = useState<SortState>({ key: 'minutes', descending: true });
  const [open, setOpen] = useState<string | null>(null);

  const names = useMemo(() => getShortNames(players), [players]);

  const rows = useMemo(() => {
    const combined = combine(stints, size).filter((row) => getPossessions(row) >= minPossessions);
    return sortRows(combined, sort, getValue);
  }, [stints, size, minPossessions, sort]);

  // most used first, so the regulars sit in the same column from row to row
  const order = useMemo(() => {
    const seconds: {[player_id: string]: number} = {};
    for (const row of getOnOff(stints)) {
      seconds[row.player_id] = row.on.seconds;
    }
    return (a: string, b: string) => seconds[b] - seconds[a];
  }, [stints]);

  // equal columns in every row, so the names line up down the table; one per line on phones
  const playersStyle = {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '2px 4px',
    '@media (min-width:600px)': { gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`, columnGap: 10 },
  };

  const handlePlayer = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    e.stopPropagation();
    navigation.player(href);
  };

  const handleSort = (key: string) => setSort({ key, descending: sort.key === key ? !sort.descending : true });

  if (!rows.length) {
    return (
      <Typography type = 'body2' style = {{ textAlign: 'center', margin: '20px 0px' }}>
        {`No ${size === 5 ? 'lineups' : `${size}-man groups`} with ${minPossessions}+ possessions in these games.`}
      </Typography>
    );
  }

  return (
    <div style = {{ overflowX: 'auto' }}>
      <Table>
        <Thead>
          <Tr>
            <Td style = {{ ...headStyle, cursor: 'default' }}><Typography type = 'caption' style = {{ fontWeight: 500 }}>{size === 5 ? 'Lineup' : 'Group'}</Typography></Td>
            {COLUMNS.map((column) => <SortHead key = {column.key} column = {column} sort = {sort} onSort = {handleSort} style = {headStyle} />)}
            <Td style = {{ ...headStyle, cursor: 'default' }} />
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((row, index) => {
            const ratings = getRatings(row);
            const isOpen = open === row.key;
            const backgroundColor = getStripe(index);
            const toggle = () => setOpen(isOpen ? null : row.key);
            return (
              <React.Fragment key = {row.key}>
              <Tr style = {Objector.extender({}, clickableStyle, { backgroundColor })} onClick = {toggle}>
                <Td style = {{ ...cellStyle, width: '100%', whiteSpace: 'normal' }}>
                  <div className = {Style.getStyleClassName(playersStyle)}>
                    {[...row.player_ids].sort(order).map((player_id) => {
                      const href = Url.player({ sport, player: { slug: players[player_id]?.slug, player_id } });
                      return (
                        <span key = {player_id}>
                          <PlayerRank player = {players[player_id]} />
                          <a style = {{ cursor: 'pointer', color: theme.link.primary }} onClick = {(e) => handlePlayer(e, href)} href = {href}>{names[player_id] || 'Unknown'}</a>
                        </span>
                      );
                    })}
                  </div>
                </Td>
                <Td style = {cellStyle}>{formatMinutes(row.seconds)}</Td>
                <Td style = {cellStyle}>{formatPlusMinus(getPlusMinus(row))}</Td>
                <Td style = {cellStyle}>{formatRating(ratings.ortg)}</Td>
                <Td style = {cellStyle}>{formatRating(ratings.drtg)}</Td>
                <Td style = {{ ...cellStyle, color: getNetColor(ratings.net), fontWeight: 600 }}>{formatNet(ratings.net)}</Td>
                <Td style = {{ ...cellStyle, padding: '6px 2px' }}>
                  <button
                    type = 'button'
                    aria-expanded = {isOpen}
                    aria-label = {isOpen ? 'Hide breakdown' : 'Show breakdown'}
                    style = {{ display: 'flex', padding: 0, border: 'none', background: 'none', color: 'inherit', cursor: 'pointer' }}
                  >
                    {isOpen ? <ExpandLessIcon style = {{ fontSize: 18 }} /> : <ExpandMoreIcon style = {{ fontSize: 18 }} />}
                  </button>
                </Td>
              </Tr>
              {isOpen ? (
                <Tr style = {{ backgroundColor }}>
                  <Td colSpan = {COLUMNS.length + 2} style = {{ padding: '0px 6px' }}><Breakdown totals = {row} /></Td>
                </Tr>
              ) : null}
              </React.Fragment>
            );
          })}
        </Tbody>
      </Table>
    </div>
  );
};

export default Lineups;
