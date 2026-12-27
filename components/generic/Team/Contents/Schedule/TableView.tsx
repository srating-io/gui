'use client';

import React, { useTransition } from 'react';


import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import HelperGame from '@/components/helpers/Game';
import useDisplayTimeZone from '@/components/hooks/useDisplayTimeZone';
import Url from '@/components/helpers/Url';
import Locked from '@/components/generic/Billing/Locked';
import { useRouter } from 'next/navigation';
import { setLoading } from '@/redux/features/loading-slice';
import General from '@/components/helpers/General';
import { Color, Objector } from '@esmalley/ts-utils';
import {
  IconButton, Skeleton, Table, Tbody, Td, Thead, Tooltip, Tr, Typography, useTheme,
} from '@esmalley/react-material-ui';
import ContentPasteSearchIcon from '@esmalley/react-material-icons/ContentPasteSearch';
import Organization from '@/components/helpers/Organization';
import QuadTag from '@/components/generic/QuadTag';
import { Team as TeamTypes } from '@srating-io/types';


const TableView = (
  { sorted_games, team_id, resumeGames = null }:
  { sorted_games; team_id: string; resumeGames?: {[game_id: string]: TeamTypes.ResumeGame} | null },
) => {
  const theme = useTheme();
  const timeZone = useDisplayTimeZone();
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
    ...(resumeGames ? [{ id: 'quad', label: 'Quad' }] : []),
    {
      id: 'score',
      label: 'Score',
    },
    {
      id: 'prediction',
      label: 'Prediction',
    },
    // the scouting report is college basketball only
    ...(sorted_games.length && sorted_games[0].organization_id === Organization.getCBBID() ? [{ id: 'scout', label: '' }] : []),
  ];

  const handleGameClick = (game) => {
    dispatch(setLoading(true));
    startTransition(() => {
      router.push(Url.game({ organization_id: game.organization_id, game }));
    });
  };

  const handleScoutClick = (e: React.SyntheticEvent, game) => {
    e.stopPropagation();
    dispatch(setLoading(true));
    startTransition(() => {
      router.push(Url.scouting({ organization_id: game.organization_id, game, team_id }));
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

  const rowContainers: React.JSX.Element[] = [];
  for (let i = 0; i < sorted_games.length; i++) {
    const game = sorted_games[i];

    const Game = new HelperGame({
      game,
    });

    const won = (game.home_score > game.away_score && game.home_team_id === team_id) || (game.home_score < game.away_score && game.away_team_id === team_id);
    const otherSide = game.home_team_id === team_id ? 'away' : 'home';

    const tableCells: React.JSX.Element[] = [];

    let tdColor = (i % 2 === 0 ? theme.grey[800] : theme.grey[900]);

    if (theme.mode === 'light') {
      tdColor = i % 2 === 0 ? theme.grey[200] : theme.grey[300];
    }



    for (let j = 0; j < headCells.length; j++) {
      const column = headCells[j];

      if (column.id === 'start_date') {
        tableCells.push(<Td key = {j} style = {{ padding: '6px' }}>{`${Game.getStartDate()} - ${Game.getStartTime(timeZone)}`}</Td>);
      } else if (column.id === 'team') {
        tableCells.push(<Td key = {j} style = {{ padding: '6px' }}>{game.home_team_id === team_id ? 'vs' : '@'} {Game.getTeamName(otherSide)}</Td>);
      } else if (column.id === 'quad') {
        tableCells.push(<Td key = {j} style = {{ padding: '6px', width: 40 }}><QuadTag game = {resumeGames ? resumeGames[game.game_id] : null} /></Td>);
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
        } else if (!hasAccessToPercentages) {
          predictionContainer.push(<Locked iconFontSize={null} key = {i} />);
        } else {
          const winPercentage = (game.home_team_id === team_id ? +(game.prediction.home_percentage * 100).toFixed(0) : +(game.prediction.away_percentage * 100).toFixed(0));
          predictionContainer.push(<Typography key = {'win_percent'} type = 'caption' style = {{ color: Color.lerpColor(worstColor, bestColor, winPercentage / 100) }}>{winPercentage}%</Typography>);
        }
        tableCells.push(<Td key = {j} style = {{ padding: '6px', width: 75 }}>{predictionContainer}</Td>);
      } else if (column.id === 'scout') {
        tableCells.push(
          <Td key = {j} style = {{ padding: '0px 6px', width: 40 }}>
            {!Game.isFinal() && !Game.isInProgress() ? (
              <Tooltip text = 'Scouting report' position = 'top'>
                <IconButton value = 'scout' onClick = {(e) => handleScoutClick(e, game)} icon = {<ContentPasteSearchIcon style = {{ fontSize: 20 }} color = 'primary' />} />
              </Tooltip>
            ) : ''}
          </Td>,
        );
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
