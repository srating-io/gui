'use client';

import { useClientAPI } from '@/components/clientAPI';
import HelperGame from '@/components/helpers/Game';
import { setDataKey } from '@/redux/features/picks-slice';
import { useAppDispatch, useAppStore } from '@/redux/hooks';
import { Objector } from '@esmalley/ts-utils';
import { Game } from '@srating-io/types';
import { useEffect } from 'react';

// seconds, the same as the scores page
const refreshRate = 15;

const PicksLoader = (
  { organization_id, division_id, date, games }:
  {
    organization_id: string;
    division_id: string;
    date: string | null;
    games: { [game_id: string]: Pick<Game.GameWithOddsAndTeams, 'game_id' | 'status' | 'start_timestamp'> };
  },
) => {
  const dispatch = useAppDispatch();
  const store = useAppStore();

  useEffect(() => {
    // a season without games yet has no date to ask for
    if (!date) {
      dispatch(setDataKey({ key: 'picksLoading', value: false }));
      return undefined;
    }

    let stale = false;
    let requesting = false;
    let loaded = false;

    const getData = () => {
      requesting = true;

      // a refresh leaves the last numbers up, not a skeleton
      if (!loaded) {
        dispatch(setDataKey({ key: 'picksLoading', value: true }));
      }

      useClientAPI({
        class: 'game',
        function: 'getScores',
        arguments: {
          organization_id,
          division_id,
          start_date: date,
        },
      }).then((response: Game.getScoresResults | { error: string }) => {
        if (stale) {
          return;
        }

        if (response && !('error' in response)) {
          const { picks } = store.getState().picksReducer;
          const rows = {};

          // a row that did not change stays the same object, so only the tiles that moved draw again
          for (const game_id in response) {
            rows[game_id] = Objector.deepEqual(picks[game_id], response[game_id]) ? picks[game_id] : response[game_id];
          }

          loaded = true;
          dispatch(setDataKey({ key: 'picks', value: rows }));
        }
      }).finally(() => {
        if (!stale) {
          requesting = false;
          dispatch(setDataKey({ key: 'picksLoading', value: false }));
        }
      });
    };

    /**
     * Is a game on, or past its start and still waiting for its first score?
     */
    const isAnyOn = () => {
      const { picks } = store.getState().picksReducer;

      return Object.values(games).some((game) => {
        const Game = new HelperGame({ game: { ...game, ...picks[game.game_id] } });

        return Game.isInProgress() || (Game.getGame().status === 'pre' && game.start_timestamp * 1000 <= Date.now());
      });
    };

    getData();

    const interval = setInterval(() => {
      const { generalReducer, picksReducer, userReducer } = store.getState();

      if (requesting || !generalReducer.online) {
        return;
      }

      // only the projections themselves move during a game, and only for someone who can see them
      if (!loaded || (picksReducer.view === 'picks' && userReducer.isValidSession && isAnyOn())) {
        getData();
      }
    }, refreshRate * 1000);

    return () => {
      stale = true;
      clearInterval(interval);
    };
  }, [organization_id, division_id, date]);

  return null;
};

export default PicksLoader;
