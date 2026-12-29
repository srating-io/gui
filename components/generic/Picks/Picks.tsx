'use client';


import Tile from '@/components/generic/Picks/Tile';
import { useAppDispatch, useAppSelector, useAppStore } from '@/redux/hooks';
import AdditionalOptions from '@/components/generic/Picks/AdditionalOptions';
import ConferencePicker from '@/components/generic/ConferencePicker';
import ConferenceChips from '../ConferenceChips';
import { setLoading } from '@/redux/features/loading-slice';
import { useMemo, useTransition } from 'react';
import { useNavigation } from '@/components/hooks/useNavigation';
import { Button, Typography } from '@esmalley/react-material-ui';
import { Game, General } from '@srating-io/types';
import HelperGame from '@/components/helpers/Game';

export type PicksGameWithPrediction = Game.getGamesResults[string] & {
  prediction?: General.Prediction;
};

export type PickResultsWithPrediction = {
  [K in keyof Game.getGamesResults]: PicksGameWithPrediction;
};


const Picks = ({ games }: {games: PickResultsWithPrediction}) => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const [isPending, startTransition] = useTransition();
  const skip_sort_game_ids = useAppSelector((state) => state.favoriteReducer.skip_sort_game_ids);
  const game_ids = useAppSelector((state) => state.favoriteReducer.game_ids);
  const picksSort = useAppSelector((state) => state.displayReducer.picksSort);
  const selectedConferences = useAppSelector((state) => state.displayReducer.conferences);

  const hasAccess = useAppSelector((state) => state.userReducer.isValidSession);
  const picksLoading = useAppSelector((state) => state.picksReducer.picksLoading);

  // What each game is ordered by, read from the store once the numbers have loaded. A refresh is
  // left out on purpose, since new live numbers would move the tile someone is reading.
  const game_id_x_order = useMemo(() => {
    const { picks } = store.getState().picksReducer;
    const order: { [game_id: string]: number | null } = {};

    for (const game_id in games) {
      const Game = new HelperGame({ game: { ...games[game_id], ...picks[game_id] } });
      const prediction = Game.getLivePrediction() || Game.getGame().prediction;

      if (picksSort === 'best_value') {
        order[game_id] = Game.getBestEdge().edge;
      } else if (picksSort === 'win_percentage' && prediction && prediction.home_percentage !== null) {
        order[game_id] = Math.max(prediction.home_percentage, prediction.away_percentage);
      } else {
        order[game_id] = null;
      }
    }

    return order;
  }, [games, picksSort, picksLoading]);

  const sorted_games = Object.values(games);

  sorted_games.sort((a, b) => {
    const aIsPinned = (
      skip_sort_game_ids.indexOf(a.game_id) === -1 &&
      game_ids.length &&
      game_ids.indexOf(a.game_id) > -1
    );

    const bIsPinned = (
      skip_sort_game_ids.indexOf(b.game_id) === -1 &&
      game_ids.length &&
      game_ids.indexOf(b.game_id) > -1
    );

    if (aIsPinned && !bIsPinned) {
      return -1;
    }

    if (!aIsPinned && bIsPinned) {
      return 1;
    }

    const aOrder = game_id_x_order[a.game_id];
    const bOrder = game_id_x_order[b.game_id];

    if (aOrder !== bOrder) {
      // Games with no market line or no projection fall to the bottom rather than being
      // treated as a zero, which would scatter them through the middle of the list.
      if (aOrder === null) {
        return 1;
      }

      if (bOrder === null) {
        return -1;
      }

      return aOrder > bOrder ? -1 : 1;
    }

    return a.start_datetime > b.start_datetime ? 1 : -1;
  });

  const gameContainers: React.JSX.Element[] = [];

  for (let i = 0; i < sorted_games.length; i++) {
    const game = sorted_games[i];

    if (
      selectedConferences.length &&
      selectedConferences.indexOf(game.teams[game.away_team_id].conference_id || '') === -1 &&
      selectedConferences.indexOf(game.teams[game.home_team_id].conference_id || '') === -1
    ) {
      continue;
    }

    gameContainers.push(<Tile key = {game.game_id} game = {game} />);
  }

  if (!hasAccess) {
    const handleSubscribe = () => {
      dispatch(setLoading(true));
      startTransition(() => {
        navigation.getRouter().push('/pricing');
      });
    };

    const handleLiveWinRate = () => {
      navigation.picksView({
        view: 'stats',
      });
    };

    return (
      <div style = {{ maxWidth: 400, margin: 'auto' }}>
        <Typography type = 'h6' style = {{ marginBottom: 10 }}>Subscription required</Typography>
        <Typography type = 'body1' style = {{ marginBottom: 10 }}>Subscribe for just $5 per month to get access to the win percentage and predicted score for every game!</Typography>
        <Typography type = 'a' onClick = {handleLiveWinRate}>View the live accuracy</Typography>
        <div style = {{ textAlign: 'right' }}>
          <Button onClick={handleSubscribe} autoFocus title = {'Subscribe'} value = 'subscribe' />
        </div>
      </div>
    );
  }

  return (
    <>
      <div style = {{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <ConferencePicker />
        <AdditionalOptions />
      </div>
      <div style = {{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <ConferenceChips />
      </div>
      <div style = {{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {
          gameContainers.length ? gameContainers : <Typography type = 'h5'>No games found :( please adjust filter. </Typography>
        }
      </div>
    </>
  );
};

export default Picks;
