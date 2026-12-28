'use client';

import { useAppSelector } from '@/redux/hooks';
import CompareStatistic, { CompareStatisticRow } from '@/components/generic/CompareStatistic';
import { getSkeleton, maxWidth } from './Client';
import HelperGame from '@/components/helpers/Game';
import Organization from '@/components/helpers/Organization';
import { Typography } from '@esmalley/react-material-ui';


const PredictionLine = ({ game }) => {
  const gamePredictionLoading = useAppSelector((state) => state.gameReducer.gamePredictionLoading);
  const gamePrediction = useAppSelector((state) => state.gameReducer.gamePrediction);

  const numberOfTeams = Organization.getNumberOfTeams({ organization_id: game.organization_id, division_id: game.division_id, season: game.season });

  const { prediction = null, prediction_live = null } = gamePrediction[game.game_id] || {};

  const locked = (!prediction || (prediction.home_percentage === null && prediction.away_percentage === null));

  const livePrediction = new HelperGame({ game: { ...game, prediction_live } }).getLivePrediction();

  const getRows = (source): CompareStatisticRow[] => [
    {
      id: 'win_percentage',
      getLabel: () => 'Win %',
      getTooltip: () => 'Predicted win %',
      leftRow: { win_percentage: source && source.away_percentage },
      rightRow: { win_percentage: source && source.home_percentage },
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
      leftRow: { score: source && source.away_score },
      rightRow: { score: source && source.home_score },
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

  if (livePrediction) {
    return (
      <>
        <Typography style = {{ textAlign: 'center', margin: '10px 0px' }} type = 'body1'>Live</Typography>
        <CompareStatistic maxWidth = {maxWidth} paper = {false} rows = {getRows(livePrediction)} max = {numberOfTeams} />
        <Typography style = {{ textAlign: 'center', margin: '10px 0px' }} type = 'body1'>Pre-game</Typography>
        <CompareStatistic maxWidth = {maxWidth} paper = {false} rows = {getRows(prediction)} max = {numberOfTeams} />
      </>
    );
  }

  return <CompareStatistic key = {game.game_id} maxWidth = {maxWidth} paper = {false} rows = {getRows(prediction)} max = {numberOfTeams} />;
};

export default PredictionLine;
