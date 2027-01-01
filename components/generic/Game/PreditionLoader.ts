'use client';

import { useClientAPI } from '@/components/clientAPI';
import { setDataKey } from '@/redux/features/game-slice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { Game } from '@srating-io/types';
import { useEffect, useState } from 'react';


const PredictionLoader = ({ game }: { game: Game.GameWithOddsAndTeams }) => {
  const { game_id, status, current_period, clock, home_score, away_score } = game;
  const dispatch = useAppDispatch();
  const session_id = useAppSelector((state) => state.userReducer.session_id);

  const [lastID, setLastID] = useState<string | null>(null);

  // The live prediction moves with the score and the clock, which the page refresh hands down.
  // Nobody gets numbers without logging in, so a visitor asks once.
  const reading = session_id ? [status, current_period, clock, home_score, away_score].join() : null;

  useEffect(() => {
    // a later change, or another game, makes this answer the wrong one
    let stale = false;

    // a refetch during the game leaves the last numbers up, not a skeleton
    if (lastID !== game_id) {
      dispatch(setDataKey({ key: 'gamePredictionLoading', value: true }));
    }

    setLastID(game_id);

    useClientAPI({
      class: 'game',
      function: 'getScores',
      arguments: {
        game_id,
      },
    }).then((response: Game.getScoresResults | { error: string }) => {
      if (!stale && response && !('error' in response)) {
        dispatch(setDataKey({ key: 'gamePrediction', value: response }));
      }
    }).finally(() => {
      if (!stale) {
        dispatch(setDataKey({ key: 'gamePredictionLoading', value: false }));
      }
    });

    return () => {
      stale = true;
    };
  }, [game_id, reading]);

  return null;
};

export default PredictionLoader;
