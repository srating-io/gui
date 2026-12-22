'use client';

import React, { useMemo, useState } from 'react';
import { Table, Tbody, Td, Thead, Tr, Typography } from '@esmalley/react-material-ui';
import { Team } from '@srating-io/types';
import Url from '@/components/helpers/Url';
import { combine, getPossessions, getRatings, LineupFilters, LineupRow } from '@/components/helpers/Lineup';
import { useNavigation } from '@/components/hooks/useNavigation';
import {
  formatMinutes, formatNet, formatRating, getNetColor, getPlayerName, PlayerRank, SortHead, SortState, sortRows,
} from './shared';
import { useTableStyles } from '@/components/hooks/useTableStyles';

const getValue = (row: LineupRow, key: string): number | null => {
  if (key === 'minutes') {
    return row.seconds;
  }
  if (key === 'possessions') {
    return getPossessions(row);
  }
  if (key === 'games') {
    return row.games;
  }
  const ratings = getRatings(row);
  return ratings[key as keyof typeof ratings];
};

/**
 * Every combination of the chosen size that shared the floor. Names link to the player; the row
 * itself is several players, so it has no single place to go.
 */
const Lineups = (
  { data, stints, filters, sport }:
  { data: Exclude<Team.getLineupsResults, { error: string }>; stints: Team.LineupStint[]; filters: LineupFilters; sport: string },
) => {
  const navigation = useNavigation();
  const { headStyle, cellStyle, getStripe } = useTableStyles();
  const [sort, setSort] = useState<SortState>({ key: 'possessions', descending: true });

  const rows = useMemo(() => {
    const combined = combine(stints, filters.size).filter((row) => getPossessions(row) >= filters.minPossessions);
    return sortRows(combined, sort, getValue);
  }, [stints, filters.size, filters.minPossessions, sort]);

  const handleSort = (key: string) => setSort({ key, descending: sort.key === key ? !sort.descending : true });

  if (!rows.length) {
    return (
      <Typography type = 'body2' style = {{ textAlign: 'center', margin: '20px 0px' }}>
        {`No ${filters.size === 5 ? 'lineups' : `${filters.size}-man combinations`} with ${filters.minPossessions}+ possessions for these filters.`}
      </Typography>
    );
  }

  const columns: [string, string][] = [['GP', 'games'], ['Min', 'minutes'], ['Poss', 'possessions'], ['ORtg', 'ortg'], ['DRtg', 'drtg'], ['Net', 'net']];

  return (
    <div style = {{ overflowX: 'auto' }}>
      <Table>
        <Thead>
          <Tr>
            <Td style = {{ ...headStyle, cursor: 'default' }}><Typography type = 'caption' style = {{ fontWeight: 500 }}>{filters.size === 5 ? 'Lineup' : 'Together'}</Typography></Td>
            {columns.map(([label, key]) => <SortHead key = {key} label = {label} sortKey = {key} sort = {sort} onSort = {handleSort} style = {headStyle} />)}
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((row, index) => {
            const ratings = getRatings(row);
            return (
              <Tr key = {row.key} style = {{ backgroundColor: getStripe(index) }}>
                <Td style = {cellStyle}>
                  {row.player_ids.map((player_id, i) => {
                    const player = data.players[player_id];
                    return (
                      <span key = {player_id}>
                        {i > 0 ? <span style = {{ margin: '0px 6px', opacity: 0.5 }}>·</span> : ''}
                        <span
                          style = {{ cursor: 'pointer', textDecoration: 'underline', textDecorationStyle: 'dotted', textUnderlineOffset: 3 }}
                          onClick = {() => navigation.player(Url.player({ sport, player: { slug: player?.slug, player_id } }))}
                        >
                          <PlayerRank player = {player} />
                          {getPlayerName(player, filters.size === 5)}
                        </span>
                      </span>
                    );
                  })}
                </Td>
                <Td style = {cellStyle}>{row.games}</Td>
                <Td style = {cellStyle}>{formatMinutes(row.seconds)}</Td>
                <Td style = {cellStyle}>{getPossessions(row)}</Td>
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
