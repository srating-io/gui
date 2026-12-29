'use client';

import { useAppSelector } from '@/redux/hooks';
import CompareStatistic, { CompareStatisticRow } from '@/components/generic/CompareStatistic';
import { getSkeleton, maxWidth } from './Client';
import LiveProjection from './LiveProjection';
import HelperGame from '@/components/helpers/Game';
import Organization from '@/components/helpers/Organization';


const PredictionLine = ({ game }) => {
  const gamePredictionLoading = useAppSelector((state) => state.gameReducer.gamePredictionLoading);
  const gamePrediction = useAppSelector((state) => state.gameReducer.gamePrediction);

  const numberOfTeams = Organization.getNumberOfTeams({ organization_id: game.organization_id, division_id: game.division_id, season: game.season });

  const { prediction = null, prediction_live = null } = gamePrediction[game.game_id] || {};

  const locked = (!prediction || (prediction.home_percentage === null && prediction.away_percentage === null));

  const compareRows: CompareStatisticRow[] = [
    {
      id: 'win_percentage',
      getLabel: () => 'Win %',
      getTooltip: () => 'Predicted win %',
      leftRow: { win_percentage: prediction && prediction.away_percentage },
      rightRow: { win_percentage: prediction && prediction.home_percentage },
      numeric: false,
      organization_ids: [Organization.getCBBID(), Organization.getCFBID(), Organization.getNBAID()],
      getViews: () => ['matchup'],
      graphable: false,
      sort: 'higher',
      locked,
      getDisplayValue: (row) => {
        return `${((!locked && 'win_percentage' in row ? Number(row.win_percentage) : 0) * 100).toFixed(0)}%`;
      },
      getValue: (row) => {
        return !locked && 'win_percentage' in row ? row.win_percentage : null;
      },
    },
    {
      id: 'predicted_score',
      getLabel: () => 'Predicted score',
      getTooltip: () => 'Predicted score',
      leftRow: { score: prediction && prediction.away_score },
      rightRow: { score: prediction && prediction.home_score },
      numeric: false,
      organization_ids: [Organization.getCBBID(), Organization.getCFBID(), Organization.getNBAID()],
      getViews: () => ['matchup'],
      graphable: false,
      sort: 'higher',
      locked,
      getDisplayValue: (row) => {
        return !locked && 'score' in row ? row.score : 0;
      },
      getValue: (row) => {
        return !locked && 'score' in row ? row.score : 0;
      },
    },
  ];

  if (gamePredictionLoading) {
    return <div style = {{ textAlign: 'center', maxWidth: 600, margin: 'auto' }}>{getSkeleton(2)}</div>;
  }

  const predictedGame = { ...game, prediction, prediction_live };

  if (!locked && new HelperGame({ game: predictedGame }).getLivePrediction()) {
    return <LiveProjection game = {predictedGame} />;
  }

  return <CompareStatistic key = {game.game_id} maxWidth = {maxWidth} paper = {false} rows = {compareRows} max = {numberOfTeams} />;
};

export default PredictionLine;
