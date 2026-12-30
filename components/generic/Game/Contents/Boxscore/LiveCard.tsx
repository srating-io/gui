'use client';

import LiveProjection from '@/components/generic/Game/LiveProjection';
import HelperGame from '@/components/helpers/Game';
import { useAppSelector } from '@/redux/hooks';
import { Paper, Skeleton, Typography } from '@esmalley/react-material-ui';

/**
 * The live projection on top of the box score, only while the game is on and for viewers who can see it.
 */
const LiveCard = ({ game }) => {
  const gamePrediction = useAppSelector((state) => state.gameReducer.gamePrediction);
  const gamePredictionLoading = useAppSelector((state) => state.gameReducer.gamePredictionLoading);
  const session_id = useAppSelector((state) => state.userReducer.session_id);
  const scoresRow = useAppSelector((state) => state.gamesReducer.scores[game.game_id]);

  const { prediction = null, prediction_live = null } = gamePrediction[game.game_id] || {};
  const predictedGame = { ...game, prediction, prediction_live };
  const Game = new HelperGame({ game: predictedGame });

  // someone the scores page got no numbers for will get none here either
  const refused = scoresRow && scoresRow.prediction && scoresRow.prediction.home_percentage === null;

  // it lands after the box score, so hold its place or everything below jumps
  const loading = gamePredictionLoading && session_id && !refused && Game.isInProgress();

  if (!loading && !Game.getLivePrediction()) {
    return null;
  }

  return (
    <>
      <Typography style = {{ textAlign: 'center', margin: '10px 0px' }} type = 'body1'>Live projection</Typography>
      {
        loading ?
          <Skeleton style = {{ height: 218, maxWidth: 600, margin: 'auto', transform: 'initial' }} /> :
          <Paper elevation = {3} style = {{ padding: 14, maxWidth: 600, width: '100%', margin: 'auto' }}>
            <LiveProjection game = {predictedGame} />
          </Paper>
      }
    </>
  );
};

export default LiveCard;
