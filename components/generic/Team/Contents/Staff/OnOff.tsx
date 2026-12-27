'use client';

import React, { useMemo, useState } from 'react';
import { Objector } from '@esmalley/ts-utils';
import { Table, Tbody, Td, Thead, Tooltip, Tr, Typography } from '@esmalley/react-material-ui';
import { Team } from '@srating-io/types';
import Url from '@/components/helpers/Url';
import { getOnOff, getPlusMinus, getPossessions, getRatings, OnOffRow } from '@/components/helpers/Lineup';
import { useNavigation } from '@/components/hooks/useNavigation';
import {
  Column, formatMinutes, formatNet, formatPlusMinus, getNetColor, getPlayerName, PlayerRank, PLUS_MINUS_COLUMN, SortHead, SortState, sortRows,
} from './shared';
import { useTableStyles } from '@/components/hooks/useTableStyles';

const COLUMNS: Column[] = [
  { label: 'Min', key: 'minutes', hint: 'Minutes this player was on the floor' },
  PLUS_MINUS_COLUMN,
  { label: 'Impact', key: 'impact', hint: 'Off impact plus def impact, the same as on court minus on bench. Depends on who they play with and against, so read it beside the minutes.' },
  { label: 'Off impact', key: 'offense', hint: 'How many more points per 100 possessions the team scores with this player on the floor than on the bench' },
  { label: 'Def impact', key: 'defense', hint: 'How many fewer points per 100 possessions the team allows with this player on the floor. Higher is better.' },
  { label: 'On court', key: 'on', hint: 'Points the team outscores opponents by per 100 possessions with this player on the floor' },
  { label: 'On bench', key: 'off', hint: 'The same number while this player sits, in games they played' },
];

type ImpactRow = {
  player_id: string;
  minutes: number;
  plusMinus: number;
  on: number | null;
  off: number | null;
  offense: number | null;
  defense: number | null;
  impact: number | null;
};

const subtract = (a: number | null, b: number | null) => (a !== null && b !== null ? a - b : null);

/** A player who barely sat has a bench number built on almost nothing, so it is left empty. */
const getImpact = (row: OnOffRow, minPossessions: number): ImpactRow => {
  const on = getRatings(row.on);
  const off = getPossessions(row.off) >= minPossessions ? getRatings(row.off) : { ortg: null, drtg: null, net: null };
  return {
    player_id: row.player_id,
    minutes: row.on.seconds,
    plusMinus: getPlusMinus(row.on),
    on: on.net,
    off: off.net,
    offense: subtract(on.ortg, off.ortg),
    // flipped, so allowing fewer reads as a plus and the two add up to the impact
    defense: subtract(off.drtg, on.drtg),
    impact: subtract(on.net, off.net),
  };
};

/**
 * The team with each player on the floor against with them on the bench, over the same games and
 * filters. A minimum applies to the smaller side, so a player who never sits shows nothing off.
 */
const OnOff = (
  { players, stints, minPossessions, sport }:
  { players: {[player_id: string]: Team.LineupPlayer}; stints: Team.LineupStint[]; minPossessions: number; sport: string },
) => {
  const navigation = useNavigation();
  const { headStyle, cellStyle, clickableStyle, getStripe } = useTableStyles();
  const [sort, setSort] = useState<SortState>({ key: 'impact', descending: true });

  const rows = useMemo(() => {
    const impacts = getOnOff(stints).filter((row) => getPossessions(row.on) >= minPossessions).map((row) => getImpact(row, minPossessions));
    return sortRows(impacts, sort, (row, key) => row[key as Exclude<keyof ImpactRow, 'player_id'>]);
  }, [stints, minPossessions, sort]);

  const handleSort = (key: string) => setSort({ key, descending: sort.key === key ? !sort.descending : true });

  if (!rows.length) {
    return <Typography type = 'body2' style = {{ textAlign: 'center', margin: '20px 0px' }}>{`No players with ${minPossessions}+ possessions in these games.`}</Typography>;
  }

  const empty = (
    <Tooltip text = {`Not enough time on the bench to compare, under ${minPossessions} possessions`}><span>-</span></Tooltip>
  );

  return (
    <div style = {{ overflowX: 'auto' }}>
      <Table>
        <Thead>
          <Tr>
            <Td style = {{ ...headStyle, cursor: 'default' }}><Typography type = 'caption' style = {{ fontWeight: 500 }}>Player</Typography></Td>
            {COLUMNS.map((column) => <SortHead key = {column.key} column = {column} sort = {sort} onSort = {handleSort} style = {headStyle} />)}
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((row, index) => {
            const player = players[row.player_id];

            return (
              <Tr
                key = {row.player_id}
                style = {Objector.extender({}, clickableStyle, { backgroundColor: getStripe(index) })}
                onClick = {() => navigation.player(Url.player({ sport, player: { slug: player?.slug, player_id: row.player_id } }))}
              >
                <Td style = {{ ...cellStyle, whiteSpace: 'normal' }}><PlayerRank player = {player} />{getPlayerName(player)}</Td>
                <Td style = {cellStyle}>{formatMinutes(row.minutes)}</Td>
                <Td style = {cellStyle}>{formatPlusMinus(row.plusMinus)}</Td>
                <Td style = {{ ...cellStyle, color: getNetColor(row.impact), fontWeight: 600 }}>{row.impact === null ? empty : formatNet(row.impact)}</Td>
                <Td style = {cellStyle}>{row.offense === null ? empty : formatNet(row.offense)}</Td>
                <Td style = {cellStyle}>{row.defense === null ? empty : formatNet(row.defense)}</Td>
                <Td style = {cellStyle}>{formatNet(row.on)}</Td>
                <Td style = {cellStyle}>{row.off === null ? empty : formatNet(row.off)}</Td>
              </Tr>
            );
          })}
        </Tbody>
      </Table>
    </div>
  );
};

export default OnOff;
