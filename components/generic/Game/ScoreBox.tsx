'use client';

import HelperGame from '@/components/helpers/Game';
import { useAppSelector } from '@/redux/hooks';
import { useTheme } from '@esmalley/react-material-ui';

type Side = 'away' | 'home';

/**
 * A side's score, green for whoever is ahead and outlined in purple for the side we had winning.
 */
const ScoreBox = ({ game, side, outlined = true }: { game; side: Side; outlined?: boolean; }) => {
  const theme = useTheme();
  const hideOdds = useAppSelector((state) => state.displayReducer.hideOdds);

  const Game = new HelperGame({ game });
  const other: Side = side === 'home' ? 'away' : 'home';

  const isPicked = (
    hideOdds !== 1 &&
    game.prediction &&
    game.prediction.home_percentage !== null &&
    game.prediction[`${side}_percentage`] > game.prediction[`${other}_percentage`]
  );

  const style: React.CSSProperties = {
    flex: 'none',
    margin: '0px 5px',
    width: 34,
    borderRadius: 5,
    textAlign: 'center',
  };

  if (outlined) {
    style.border = `2px solid ${isPicked ? theme.secondary.dark : theme.text.secondary}`;
  }

  if (game[`${side}_score`] > game[`${other}_score`]) {
    style.backgroundColor = 'rgba(66, 245, 96, 0.5)';
  }

  return <div style = {style}>{Game.isInProgress() || Game.isFinal() ? game[`${side}_score`] || 0 : '-'}</div>;
};

export default ScoreBox;
