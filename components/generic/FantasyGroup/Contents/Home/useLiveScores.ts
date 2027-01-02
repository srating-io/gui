'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Game, General } from '@srating-io/types';
import { useClientAPI } from '@/components/clientAPI';
import HelperGame from '@/components/helpers/Game';
import { useAppSelector } from '@/redux/hooks';

// seconds, the same as the scores page
const refreshRate = 15;

type Scores = {[game_id: string]: Pick<General.Game, 'status' | 'home_score' | 'away_score' | 'clock' | 'current_period'>};

const NO_GAMES: General.Games = {};

const withScores = (games: General.Games, scores: Scores): General.Games => {
  const merged: General.Games = {};

  for (const game_id in games) {
    // a final that came with the picks is newer than any score read while it was being played
    merged[game_id] = games[game_id].status === 'final' ? games[game_id] : { ...games[game_id], ...(scores[game_id] || {}) };
  }

  return merged;
};

/** In progress, or past its start and still waiting for its first score. */
const isOn = (game: General.Game): boolean => {
  return new HelperGame({ game }).isInProgress() || (game.status === 'pre' && +game.start_timestamp * 1000 <= Date.now());
};

/** The same games with their scores kept current. Asks only about the ones that are on, so a settled round asks nothing. */
const useLiveScores = (games: General.Games | null): General.Games => {
  const online = useAppSelector((state) => state.generalReducer.online);

  const [scores, setScores] = useState<Scores>({});
  const current = useMemo(() => (games ? withScores(games, scores) : NO_GAMES), [games, scores]);

  const latest = useRef(current);

  useEffect(() => {
    latest.current = current;
  }, [current]);

  const key = Object.keys(current).sort().join(',');

  useEffect(() => {
    if (!key || !online) {
      return undefined;
    }

    let stale = false;
    let requesting = false;

    const refresh = () => {
      const game_id = Object.values(latest.current).filter(isOn).map((row) => row.game_id);

      if (requesting || !game_id.length || document.hidden) {
        return;
      }

      requesting = true;

      useClientAPI({
        class: 'game',
        function: 'getScores',
        arguments: { game_id },
      }).then((response: Game.getScoresResults | { error: string }) => {
        if (stale || !response || 'error' in response) {
          return;
        }

        const next: Scores = {};

        for (const id in response) {
          const { status, home_score, away_score, clock, current_period } = response[id];
          next[id] = { status, home_score, away_score, clock, current_period } as Scores[string];
        }

        setScores((prev) => ({ ...prev, ...next }));
      }).catch(() => {}).finally(() => {
        requesting = false;
      });
    };

    // also runs on reconnecting, which a tab does when it comes back from a while in the background
    refresh();

    const interval = setInterval(refresh, refreshRate * 1000);

    // a shorter absence never disconnects, so catch up on that here
    document.addEventListener('visibilitychange', refresh);

    return () => {
      stale = true;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [key, online]);

  return current;
};

export default useLiveScores;
