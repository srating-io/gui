'use client';

import { useEffect, useState } from 'react';
import { Fantasy, General } from '@srating-io/types';
import { useClientAPI } from '@/components/clientAPI';
import { useAppSelector } from '@/redux/hooks';

export type RunData = {
  fantasy_selections: Fantasy.FantasySelections;
  fantasy_slates: Fantasy.FantasySlates;
  teams: General.Teams;
};

/** Every round of each entry, by id. An entry is missing while it loads and null when it could not. */
const useRuns = (fantasy_entry_ids: string[]): {[fantasy_entry_id: string]: RunData | null} => {
  // a new object whenever a round is broadcast, which is when there is something new to read
  const live_fantasy_slates = useAppSelector((state) => state.fantasyGroupReducer.fantasy_slates);
  const session_id = useAppSelector((state) => state.userReducer.session_id);

  const [runs, setRuns] = useState<{[fantasy_entry_id: string]: RunData | null}>({});

  const key = fantasy_entry_ids.join(',');

  useEffect(() => {
    let current = true;

    // a failed refresh keeps what an earlier read got
    const fail = (fantasy_entry_id: string) => {
      if (current) {
        setRuns((prev) => ({ ...prev, [fantasy_entry_id]: prev[fantasy_entry_id] || null }));
      }
    };

    (key ? key.split(',') : []).forEach((fantasy_entry_id) => {
      useClientAPI({
        class: 'fantasy_selection',
        function: 'loadEntry',
        arguments: { fantasy_entry_id },
      }).then((data: Partial<RunData> & { error?: string }) => {
        if (!data || data.error) {
          fail(fantasy_entry_id);
          return;
        }

        if (current) {
          // an api older than this gui leaves out the slates and teams
          const run = {
            fantasy_selections: data.fantasy_selections || {},
            fantasy_slates: data.fantasy_slates || {},
            teams: data.teams || {},
          };
          setRuns((prev) => ({ ...prev, [fantasy_entry_id]: run }));
        }
      }).catch(() => fail(fantasy_entry_id));
    });

    return () => {
      current = false;
    };
  }, [key, live_fantasy_slates, session_id]);

  return runs;
};

export default useRuns;
