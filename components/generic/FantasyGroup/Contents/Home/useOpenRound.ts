'use client';

import { useCallback, useState } from 'react';
import { Fantasy } from '@srating-io/types';
import { useAppSelector } from '@/redux/hooks';
import FantasyGroup, { getOwnEntries } from '@/components/helpers/FantasyGroup';
import HelperTeam from '@/components/helpers/Team';
import useRuns, { RunData } from '../Survivor/useRuns';

export type OpenRound = {
  /** the user's entries, knocked out ones included */
  own: Fantasy.FantasyEntry[];
  runs: {[fantasy_entry_id: string]: RunData | null};
  /** the round still taking picks, null when there is none or the user has nobody left in it */
  fantasy_slate: Fantasy.FantasySlate | null;
  closed: boolean;
  onClose: () => void;
  /** each living entry's pick; `picked` is null until it is known */
  todo: { fantasy_entry: Fantasy.FantasyEntry; picked: boolean | null; teamName: string }[];
  needsPick: boolean;
};

/** What the user still owes a survivor league. Read once for the home page, since two of its cards show it. */
const useOpenRound = (): OpenRound => {
  // the round whose deadline passed while this was open, ahead of the lock the api broadcasts
  const [closedSlateID, setClosedSlateID] = useState<string | null>(null);

  const fantasy_group = useAppSelector((state) => state.fantasyGroupReducer.fantasy_group);
  const fantasy_entrys = useAppSelector((state) => state.fantasyGroupReducer.fantasy_entrys);
  const user_id = useAppSelector((state) => state.userReducer.user.user_id);

  // empty for the other league types, so they read nothing
  const own = new FantasyGroup({ fantasy_group }).isSurvivor() ? getOwnEntries(fantasy_entrys, user_id) : [];
  const living = own.filter((row) => +row.eliminated === 0);
  const runs = useRuns(own.map((row) => row.fantasy_entry_id));

  // the rounds are the league's, so any entry's copy will do
  const loaded = own.map((row) => runs[row.fantasy_entry_id]).find((row) => !!row);
  const fantasy_slate = (loaded && living.length)
    ? Object.values(loaded.fantasy_slates).filter((row) => +row.locked === 0).sort((a, b) => +a.ordinal - +b.ordinal)[0] || null
    : null;
  const fantasy_slate_id = fantasy_slate ? fantasy_slate.fantasy_slate_id : null;
  const closed = !!fantasy_slate_id && fantasy_slate_id === closedSlateID;

  const onClose = useCallback(() => setClosedSlateID(fantasy_slate_id), [fantasy_slate_id]);

  const todo = !fantasy_slate_id ? [] : living.map((row) => {
    const run = runs[row.fantasy_entry_id];
    const selection = run ? Object.values(run.fantasy_selections).find((r) => r.fantasy_slate_id === fantasy_slate_id && r.team_id) : null;
    const team = run && selection && selection.team_id ? run.teams[selection.team_id] : null;

    return {
      fantasy_entry: row,
      picked: run ? !!selection : null,
      teamName: team ? new HelperTeam({ team }).getName() : 'Picked',
    };
  });

  return {
    own,
    runs,
    fantasy_slate,
    closed,
    onClose,
    todo,
    needsPick: !closed && todo.some((row) => row.picked === false),
  };
};

export default useOpenRound;
