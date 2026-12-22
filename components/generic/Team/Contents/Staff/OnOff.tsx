'use client';

import React, { useMemo, useState } from 'react';
import { Objector } from '@esmalley/ts-utils';
import { Table, Tbody, Td, Thead, Tr, Typography } from '@esmalley/react-material-ui';
import { Team } from '@srating-io/types';
import Url from '@/components/helpers/Url';
import { getOnOff, getPossessions, getRatings, LineupFilters, OnOffRow } from '@/components/helpers/Lineup';
import { useNavigation } from '@/components/hooks/useNavigation';
import {
  formatMinutes, formatNet, formatRating, getNetColor, getPlayerName, PlayerRank, SortHead, SortState, sortRows,
} from './shared';
import { useTableStyles } from '@/components/hooks/useTableStyles';

const makeGetValue = (minPossessions: number) => (row: OnOffRow, key: string): number | null => {
  const on = getRatings(row.on);
  const off = getRatings(row.off);
  switch (key) {
    case 'minutes': return row.on.seconds;
    case 'possessions': return getPossessions(row.on);
    case 'on_ortg': return on.ortg;
    case 'on_drtg': return on.drtg;
    case 'on_net': return on.net;
    case 'off_net': return off.net;
    case 'diff': return on.net !== null && off.net !== null && getPossessions(row.off) >= minPossessions ? on.net - off.net : null;
    default: return null;
  }
};

/**
 * The team with each player on the floor against with them on the bench, over the same games and
 * filters. A minimum applies to the smaller side, so a player who never sits shows nothing off.
 */
const OnOff = (
  { data, stints, filters, sport }:
  { data: Exclude<Team.getLineupsResults, { error: string }>; stints: Team.LineupStint[]; filters: LineupFilters; sport: string },
) => {
  const navigation = useNavigation();
  const { headStyle, cellStyle, clickableStyle, getStripe } = useTableStyles();
  const [sort, setSort] = useState<SortState>({ key: 'diff', descending: true });

  const rows = useMemo(() => {
    const onOff = getOnOff(stints).filter((row) => getPossessions(row.on) >= filters.minPossessions);
    return sortRows(onOff, sort, makeGetValue(filters.minPossessions));
  }, [stints, filters.minPossessions, sort]);

  const handleSort = (key: string) => setSort({ key, descending: sort.key === key ? !sort.descending : true });

  if (!rows.length) {
    return <Typography type = 'body2' style = {{ textAlign: 'center', margin: '20px 0px' }}>{`No players with ${filters.minPossessions}+ possessions for these filters.`}</Typography>;
  }

  const columns: [string, string][] = [
    ['Min on', 'minutes'], ['Poss on', 'possessions'], ['ORtg on', 'on_ortg'], ['DRtg on', 'on_drtg'], ['Net on', 'on_net'], ['Net off', 'off_net'], ['On - off', 'diff'],
  ];

  return (
    <div style = {{ overflowX: 'auto' }}>
      <Table>
        <Thead>
          <Tr>
            <Td style = {{ ...headStyle, cursor: 'default' }}><Typography type = 'caption' style = {{ fontWeight: 500 }}>Player</Typography></Td>
            {columns.map(([label, key]) => <SortHead key = {key} label = {label} sortKey = {key} sort = {sort} onSort = {handleSort} style = {headStyle} />)}
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((row, index) => {
            const player = data.players[row.player_id];
            const on = getRatings(row.on);
            const off = getRatings(row.off);
            // a player who barely sat has an off number built on almost nothing
            const offThin = getPossessions(row.off) < filters.minPossessions;
            const diff = on.net !== null && off.net !== null && !offThin ? on.net - off.net : null;

            return (
              <Tr
                key = {row.player_id}
                style = {Objector.extender({}, clickableStyle, { backgroundColor: getStripe(index) })}
                onClick = {() => navigation.player(Url.player({ sport, player: { slug: player?.slug, player_id: row.player_id } }))}
              >
                <Td style = {cellStyle}><PlayerRank player = {player} />{getPlayerName(player)}</Td>
                <Td style = {cellStyle}>{formatMinutes(row.on.seconds)}</Td>
                <Td style = {cellStyle}>{getPossessions(row.on)}</Td>
                <Td style = {cellStyle}>{formatRating(on.ortg)}</Td>
                <Td style = {cellStyle}>{formatRating(on.drtg)}</Td>
                <Td style = {{ ...cellStyle, color: getNetColor(on.net) }}>{formatNet(on.net)}</Td>
                <Td style = {{ ...cellStyle, color: offThin ? undefined : getNetColor(off.net), opacity: offThin ? 0.5 : 1 }}>{offThin ? `${getPossessions(row.off)} poss` : formatNet(off.net)}</Td>
                <Td style = {{ ...cellStyle, color: getNetColor(diff), fontWeight: 600 }}>{formatNet(diff)}</Td>
              </Tr>
            );
          })}
        </Tbody>
      </Table>
    </div>
  );
};

export default OnOff;
