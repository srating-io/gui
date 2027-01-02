'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Fantasy, General } from '@srating-io/types';
import { useClientAPI } from '@/components/clientAPI';
import { useAppSelector } from '@/redux/hooks';
import { getPickableSlates } from './slatePicks';
import useLiveScores from './useLiveScores';

export type SlateData = {
  fantasy_slate: Fantasy.FantasySlate;
  fantasy_selections: Fantasy.FantasySelections;
  games: General.Games;
  teams: General.Teams;
};

/** A league's rounds, and everyone's picks for the one on screen. */
const useSlatePicks = () => {
  const fantasy_group_id = useAppSelector((state) => state.fantasyGroupReducer.fantasy_group.fantasy_group_id);
  const live_fantasy_slates = useAppSelector((state) => state.fantasyGroupReducer.fantasy_slates);
  const session_id = useAppSelector((state) => state.userReducer.session_id);

  // Kept out of the store on purpose: useRuns reloads every entry when the store's rounds change.
  const [loaded, setLoaded] = useState<Fantasy.FantasySlates | null>(null);
  const [slates, setSlates] = useState<{[fantasy_slate_id: string]: SlateData}>({});
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selectedID, setSelectedID] = useState<string | null>(null);

  useEffect(() => {
    let current = true;

    setFailed(false);

    useClientAPI({
      class: 'fantasy_slate',
      function: 'loadGroupSlates',
      arguments: { fantasy_group_id },
    }).then((data: { fantasy_slates?: Fantasy.FantasySlates; error?: string }) => {
      if (!current) {
        return;
      }

      if (!data || data.error || !data.fantasy_slates) {
        setFailed(true);
        return;
      }

      setLoaded(data.fantasy_slates);
    }).catch(() => {
      if (current) {
        setFailed(true);
      }
    });

    return () => {
      current = false;
    };
  }, [fantasy_group_id, session_id, attempt]);

  // broadcasts land in the store, so its copy of a round is the newer one
  const fantasy_slates = useMemo(() => ({ ...(loaded || {}), ...(live_fantasy_slates || {}) }), [loaded, live_fantasy_slates]);
  const ordered = useMemo(() => getPickableSlates(fantasy_slates), [fantasy_slates]);

  // the newest closed round until someone steps, since that is the one with picks to see
  const closed = ordered.filter((row) => +row.locked === 1);
  const fantasy_slate = ordered.find((row) => row.fantasy_slate_id === selectedID) || closed[closed.length - 1] || ordered[0] || null;

  const fantasy_slate_id = fantasy_slate && loaded ? fantasy_slate.fantasy_slate_id : null;
  // what a round shows changes when it locks, and again when it settles
  const phase = fantasy_slate ? `${+fantasy_slate.locked}-${+fantasy_slate.resolved}` : '';

  useEffect(() => {
    if (!fantasy_slate_id) {
      return undefined;
    }

    let current = true;

    setFailed(false);

    useClientAPI({
      class: 'fantasy_slate',
      function: 'load',
      arguments: { fantasy_slate_id },
    }).then((data: SlateData & { error?: string }) => {
      // the card has moved to another round since
      if (!current) {
        return;
      }

      if (!data || data.error) {
        setFailed(true);
        return;
      }

      setSlates((prev) => ({ ...prev, [fantasy_slate_id]: data }));
    }).catch(() => {
      if (current) {
        setFailed(true);
      }
    });

    return () => {
      current = false;
    };
  }, [fantasy_slate_id, phase, session_id, attempt]);

  // an earlier read of this round stays up while it refreshes, or if that fails
  const slate = (fantasy_slate_id && slates[fantasy_slate_id]) || null;

  // only the games somebody picked, of a round that can have hundreds
  const picked = useMemo(() => {
    if (!slate) {
      return null;
    }

    const games: General.Games = {};

    for (const row of Object.values(slate.fantasy_selections)) {
      if (row.team_id && slate.games[row.game_id]) {
        games[row.game_id] = slate.games[row.game_id];
      }
    }

    return games;
  }, [slate]);

  const games = useLiveScores(picked);
  const data = useMemo(() => (slate ? { ...slate, games } : null), [slate, games]);

  const retry = useCallback(() => setAttempt((prev) => prev + 1), []);

  const index = fantasy_slate ? ordered.indexOf(fantasy_slate) : -1;

  return {
    fantasy_slates,
    fantasy_slate,
    data,
    loaded: !!loaded,
    failed,
    retry,
    previous: index > 0 ? ordered[index - 1] : null,
    next: index > -1 && index < ordered.length - 1 ? ordered[index + 1] : null,
    onSelect: setSelectedID,
  };
};

export default useSlatePicks;
