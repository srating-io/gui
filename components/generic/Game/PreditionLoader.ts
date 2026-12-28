'use client';

import { useClientAPI } from '@/components/clientAPI';
import { setDataKey } from '@/redux/features/game-slice';
import { useAppDispatch } from '@/redux/hooks';
import { Game } from '@srating-io/types';
import { useEffect, useState } from 'react';


const PredictionLoader = ({ game }: { game: Game.GameWithOddsAndTeams }) => {
  const { game_id, status, current_period, clock, home_score, away_score } = game;
  const dispatch = useAppDispatch();

  const [loading, setLoading] = useState(false);
  const [lastID, setLastID] = useState<string | null>(null);

  const getData = () => {
    if (loading) {
      return;
    }

    setLoading(true);
    setLastID(game_id);

    // a refetch during the game leaves the last numbers up, not a skeleton
    if (lastID !== game_id) {
      dispatch(setDataKey({ key: 'gamePredictionLoading', value: true }));
    }

    useClientAPI({
      class: 'game',
      function: 'getScores',
      arguments: {
        game_id,
      },
    }).then((response: Game.getScoresResults | { error: string }) => {
      if (response && !('error' in response)) {
        dispatch(setDataKey({ key: 'gamePrediction', value: response }));
      }
      dispatch(setDataKey({ key: 'gamePredictionLoading', value: false }));
      setLoading(false);
    }).catch((e) => {
      dispatch(setDataKey({ key: 'gamePredictionLoading', value: false }));
      setLoading(false);
    });
  };


  // the live prediction moves with the score and the clock, which the page refresh hands down
  useEffect(() => {
    getData();
  }, [game_id, status, current_period, clock, home_score, away_score]);

  return null;
};

export default PredictionLoader;
