'use client';

import React, { useTransition } from 'react';


import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import HelperGame from '@/components/helpers/Game';
import Url from '@/components/helpers/Url';
import Locked from '@/components/generic/Billing/Locked';
import { useRouter } from 'next/navigation';
import { setLoading } from '@/redux/features/loading-slice';
import General from '@/components/helpers/General';
import { Color, Objector } from '@esmalley/ts-utils';
import {
  Skeleton, Table, Tbody, Td, Thead, Tooltip, Tr, Typography, useTheme,
} from '@esmalley/react-material-ui';
import HomeIcon from '@esmalley/react-material-icons/Home';
import HelperLocation from '@/components/helpers/Location';
import { ScheduleTravelRow } from '@/components/generic/Travel/stats';
import { getLegPlace } from '@/components/generic/Travel/TravelStrip';
import { General as GeneralTypes } from '@srating-io/types';
import type { ScheduleGameWithPrediction } from './Client';


const TableView = (
  {
    sorted_games,
    team_id,
    travelRows,
    locations,
  }:
  {
    sorted_games: ScheduleGameWithPrediction[];
    team_id: string;
    travelRows: {[game_id: string]: ScheduleTravelRow} | null;
    locations: GeneralTypes.Locations;
  },
) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const isLoadingPredictions = useAppSelector((state) => state.teamReducer.schedulePredictionsLoading);

  const bestColor = General.getBestColor();
  const worstColor = General.getWorstColor();


  const router = useRouter();
  const [isPending, startTransition] = useTransition();


  const headCells = [
    {
      id: 'start_date',
      label: 'Date',
    },
    {
      id: 'team',
      label: 'Opponent',
    },
    ...(travelRows ? [
      {
        id: 'rest',
        label: 'Rest',
      },
      {
        id: 'miles',
        label: 'Miles',
      },
      {
        id: 'zone',
        label: 'TZ',
      },
    ] : []),
    {
      id: 'score',
      label: 'Score',
    },
    {
      id: 'prediction',
      label: 'Prediction',
    },
  ];

  const handleGameClick = (game) => {
    dispatch(setLoading(true));
    startTransition(() => {
      router.push(Url.game({ organization_id: game.organization_id, game }));
    });
  };

  const trStyle = {
    '&:hover td': {
      backgroundColor: theme.mode === 'light' ? theme.info.light : theme.info.dark,
    },
    '&:hover': {
      cursor: 'pointer',
    },
  };

  const getMilesCell = (row: ScheduleTravelRow | null) => {
    if (!row || row.miles === null) {
      return '-';
    }

    const from = row.from_location_id ? getLegPlace(row.from_location_id, locations) : 'unknown';
    const text = `${row.went_home_first ? 'Back home first, then ' : ''}${HelperLocation.formatMiles(row.miles)} from ${from}`;

    return (
      <Tooltip text = {text} position = 'top'>
        <span style = {{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
          {Math.round(row.miles).toLocaleString()}
          {row.went_home_first ? <HomeIcon style = {{ fontSize: 14, color: theme.text.secondary }} /> : ''}
        </span>
      </Tooltip>
    );
  };

  const rowContainers: React.JSX.Element[] = [];
  for (let i = 0; i < sorted_games.length; i++) {
    const game = sorted_games[i];

    const Game = new HelperGame({
      game,
    });

    const travelRow = travelRows ? travelRows[game.game_id] : null;
    const homeScore = game.home_score ?? 0;
    const awayScore = game.away_score ?? 0;
    const won = (homeScore > awayScore && game.home_team_id === team_id) || (homeScore < awayScore && game.away_team_id === team_id);
    const otherSide = game.home_team_id === team_id ? 'away' : 'home';

    const tableCells: React.JSX.Element[] = [];

    let tdColor = (i % 2 === 0 ? theme.grey[800] : theme.grey[900]);

    if (theme.mode === 'light') {
      tdColor = i % 2 === 0 ? theme.grey[200] : theme.grey[300];
    }



    for (let j = 0; j < headCells.length; j++) {
      const column = headCells[j];

      if (column.id === 'start_date') {
        tableCells.push(<Td key = {j} style = {{ padding: '6px' }}>{`${Game.getStartDate(null)} - ${Game.getStartTime()}`}</Td>);
      } else if (column.id === 'team') {
        tableCells.push(<Td key = {j} style = {{ padding: '6px' }}>{game.home_team_id === team_id ? 'vs' : '@'} {Game.getTeamName(otherSide)}</Td>);
      } else if (column.id === 'rest') {
        const rest = travelRow ? travelRow.rest_days : null;
        // a game the day after the last one is the turnaround worth flagging
        const restColor = rest !== null && rest <= 1 ? theme.warning.main : undefined;
        tableCells.push(<Td key = {j} style = {{ padding: '6px', whiteSpace: 'nowrap', color: restColor }}>{rest === null ? '-' : `${rest}d`}</Td>);
      } else if (column.id === 'miles') {
        tableCells.push(<Td key = {j} style = {{ padding: '6px', whiteSpace: 'nowrap' }}>{getMilesCell(travelRow)}</Td>);
      } else if (column.id === 'zone') {
        const zone = travelRow ? travelRow.zone_change : null;
        let zoneText = '-';
        if (zone === 0) {
          zoneText = '0';
        } else if (zone !== null) {
          zoneText = `${zone > 0 ? '+' : ''}${zone}`;
        }
        tableCells.push(<Td key = {j} style = {{ padding: '6px', whiteSpace: 'nowrap' }}>{zoneText}</Td>);
      } else if (column.id === 'score') {
        let scoreText = '-';
        if (Game.isFinal()) {
          scoreText = `${(won ? 'W ' : 'L ') + game.home_score}-${game.away_score}`;
        } else if (Game.isInProgress()) {
          scoreText = 'Live';
        }
        tableCells.push(<Td key = {j} style = {{ padding: '6px' }}>{scoreText}</Td>);
      } else if (column.id === 'prediction') {
        const predictionContainer: React.JSX.Element[] = [];
        const hasAccessToPercentages = !(!game.prediction || (game.prediction.home_percentage === null && game.prediction.home_percentage === null));

        if (isLoadingPredictions) {
          predictionContainer.push(<Skeleton style = {{ backgroundColor: theme.grey[500] }} key = {i} />);
        } else if (!hasAccessToPercentages || !game.prediction) {
          predictionContainer.push(<Locked iconFontSize={null} key = {i} />);
        } else {
          const winPercentage = (game.home_team_id === team_id ? +(game.prediction.home_percentage * 100).toFixed(0) : +(game.prediction.away_percentage * 100).toFixed(0));
          predictionContainer.push(<Typography key = {'win_percent'} type = 'caption' style = {{ color: Color.lerpColor(worstColor, bestColor, winPercentage / 100) }}>{winPercentage}%</Typography>);
        }
        tableCells.push(<Td key = {j} style = {{ padding: '6px', width: 75 }}>{predictionContainer}</Td>);
      }
    }

    rowContainers.push(
      <Tr
        style = {Objector.extender({}, trStyle, { backgroundColor: tdColor })}
        key={game.game_id}
        onClick={() => { handleGameClick(game); }}
      >
        {tableCells}
      </Tr>,
    );
  }

  return (
    <>
      <Table>
        <Thead>
          <Tr>
            {headCells.map((headCell) => {
              const tdStyle = {
                padding: '4px 5px',
                whiteSpace: 'nowrap',
                backgroundColor: theme.mode === 'light' ? theme.grey[200] : theme.grey[900],
              };

              return (
                <Td
                  style = {tdStyle}
                  key={headCell.id}
                >
                  {headCell.label}
                </Td>
              );
            })}
          </Tr>
        </Thead>
        <Tbody>
          {rowContainers}
        </Tbody>
      </Table>
    </>
  );
};

export default TableView;
