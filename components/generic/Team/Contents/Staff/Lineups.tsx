'use client';

import React, { useMemo, useState } from 'react';
import { Table, Tbody, Td, Thead, Tr, Typography } from '@esmalley/react-material-ui';
import { Team } from '@srating-io/types';
import Url from '@/components/helpers/Url';
import { combine, getPossessions, getRatings, LineupRow, LineupSize } from '@/components/helpers/Lineup';
import { useNavigation } from '@/components/hooks/useNavigation';
import {
  Column, formatMinutes, formatNet, formatRating, getNetColor, getShortNames, PlayerRank, SortHead, SortState, sortRows,
} from './shared';
import { useTableStyles } from '@/components/hooks/useTableStyles';

const getValue = (row: LineupRow, key: string): number | null => {
  if (key === 'minutes') {
    return row.seconds;
  }
  const ratings = getRatings(row);
  return ratings[key as keyof typeof ratings];
};

const COLUMNS: Column[] = [
  { label: 'Min', key: 'minutes', hint: 'Minutes on the floor together' },
  { label: 'Offense', key: 'ortg', hint: 'Points scored per 100 possessions' },
  { label: 'Defense', key: 'drtg', hint: 'Points allowed per 100 possessions. Lower is better.' },
  { label: 'Net', key: 'net', hint: 'Points scored minus allowed per 100 possessions. Not adjusted for opponent or teammates.' },
];

/**
 * Every combination of the chosen size that shared the floor. Names link to the player; the row
 * itself is several players, so it has no single place to go.
 */
const Lineups = (
  { players, stints, size, minPossessions, sport }:
  { players: {[player_id: string]: Team.LineupPlayer}; stints: Team.LineupStint[]; size: LineupSize; minPossessions: number; sport: string },
) => {
  const navigation = useNavigation();
  const { headStyle, cellStyle, getStripe } = useTableStyles();
  const [sort, setSort] = useState<SortState>({ key: 'minutes', descending: true });

  const names = useMemo(() => getShortNames(players), [players]);

  const rows = useMemo(() => {
    const combined = combine(stints, size).filter((row) => getPossessions(row) >= minPossessions);
    return sortRows(combined, sort, getValue);
  }, [stints, size, minPossessions, sort]);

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
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((row, index) => {
            const ratings = getRatings(row);
            return (
              <Tr key = {row.key} style = {{ backgroundColor: getStripe(index) }}>
                <Td style = {{ ...cellStyle, whiteSpace: 'normal' }}>
                  {row.player_ids.map((player_id, i) => {
                    return (
                      <span key = {player_id}>
                        {i > 0 ? <span style = {{ opacity: 0.5 }}> · </span> : ''}
                        <span
                          style = {{ cursor: 'pointer', whiteSpace: 'nowrap', textDecoration: 'underline', textDecorationStyle: 'dotted', textUnderlineOffset: 3 }}
                          onClick = {() => navigation.player(Url.player({ sport, player: { slug: players[player_id]?.slug, player_id } }))}
                        >
                          <PlayerRank player = {players[player_id]} />{names[player_id] || 'Unknown'}
                        </span>
                      </span>
                    );
                  })}
                </Td>
                <Td style = {cellStyle}>{formatMinutes(row.seconds)}</Td>
                <Td style = {cellStyle}>{formatRating(ratings.ortg)}</Td>
                <Td style = {cellStyle}>{formatRating(ratings.drtg)}</Td>
                <Td style = {{ ...cellStyle, color: getNetColor(ratings.net), fontWeight: 600 }}>{formatNet(ratings.net)}</Td>
              </Tr>
            );
          })}
        </Tbody>
      </Table>
    </div>
  );
};

export default Lineups;
