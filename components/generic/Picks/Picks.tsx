'use client';


import Tile, { getSkeleton, maxWidth } from '@/components/generic/Picks/Tile';
import { useAppDispatch, useAppSelector, useAppStore } from '@/redux/hooks';
import ConferenceChips from '../ConferenceChips';
import { updateGameSort } from '@/redux/features/favorite-slice';
import { setLoading } from '@/redux/features/loading-slice';
import { useScrollContext } from '@/contexts/scrollContext';
import { useEffect, useMemo, useRef, useTransition } from 'react';
import { shallowEqual } from 'react-redux';
import useGamesFilter from '@/components/hooks/useGamesFilter';
import { useNavigation } from '@/components/hooks/useNavigation';
import { Button, Paper, Typography } from '@esmalley/react-material-ui';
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
  const scrollRef = useScrollContext();
  const [isPending, startTransition] = useTransition();
  const skip_sort_game_ids = useAppSelector((state) => state.favoriteReducer.skip_sort_game_ids);
  const game_ids = useAppSelector((state) => state.favoriteReducer.game_ids);
  const {
    conferences, statuses, gamesFilter, rank, picksSort,
  } = useAppSelector((state) => state.displayReducer);
  const { isShown, needsRanks } = useGamesFilter();
  const gameStats = useAppSelector((state) => state.picksReducer.gameStats);
  const gameStatsLoading = useAppSelector((state) => state.picksReducer.gameStatsLoading);

  const hasAccess = useAppSelector((state) => state.userReducer.isValidSession);
  const picksLoading = useAppSelector((state) => state.picksReducer.picksLoading);

  // only the status, so a refresh that moves a score does not draw the whole list again
  const game_id_x_status = useAppSelector((state) => {
    const { picks } = state.picksReducer;

    return Object.fromEntries(Object.keys(games).map((game_id) => [game_id, (picks[game_id] || games[game_id]).status]));
  }, shallowEqual);

  // the rank only picks the games under a top 25 or 50 filter, otherwise it is just a label
  const listKey = [conferences, statuses, gamesFilter, needsRanks ? rank : '', picksSort].join('|');
  const lastListKey = useRef(listKey);

  // the filters stay on screen, so one can change halfway down the page, and the new list starts at its top
  useEffect(() => {
    if (lastListKey.current === listKey) {
      return;
    }

    lastListKey.current = listKey;
    dispatch(updateGameSort(null));

    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [listKey]);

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

  let gameContainers: React.JSX.Element[] = [];

  for (let i = 0; i < sorted_games.length; i++) {
    const game = sorted_games[i];
    const ranks = gameStats[game.game_id]?.historical || {};

    if (!isShown({ ...game, status: game_id_x_status[game.game_id] }, ranks[game.away_team_id], ranks[game.home_team_id])) {
      continue;
    }

    gameContainers.push(<Tile key = {game.game_id} game = {game} />);
  }

  // without the ranks, the top 25 / 50 filter would hide every game
  if (needsRanks && gameStatsLoading) {
    gameContainers = [1, 2, 3].map((key) => (
      <Paper key = {key} style = {{ width: '100%', maxWidth, margin: '10px 0px', padding: 10 }}>{getSkeleton(10)}</Paper>
    ));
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
      <div style = {{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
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
