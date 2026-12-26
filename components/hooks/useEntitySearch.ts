'use client';

import { useEffect, useRef, useState } from 'react';

import { useClientAPI } from '@/components/clientAPI';
import useDebounce from '@/components/hooks/useDebounce';
import { AutocompleteOption } from '@esmalley/react-material-ui';
import { Textor } from '@esmalley/ts-utils';
import { General } from '@srating-io/types';


type Career = {
  begin: string;
  end: string;
};

type Results = {
  teams: General.Team[];
  players: (General.Player & Career)[];
  coaches: (General.Coach & Career)[];
};

const EMPTY: Results = { teams: [], players: [], coaches: [] };

const getPersonLabel = (row: { first_name?: string; last_name?: string } & Career) => {
  return `${row.first_name} ${row.last_name} (${row.begin}-${row.end})`;
};

/**
 * Finds teams, players and coaches by name, for an Autocomplete.
 *
 * `team`, `player` and `coach` narrow what the api looks through, and leaving them out searches all.
 */
const useEntitySearch = (
  { organization_id, division_id, team, player, coach }:
  {
    organization_id: string | null;
    division_id: string | null;
    team?: 0 | 1;
    player?: 0 | 1;
    coach?: 0 | 1;
  },
) => {
  const [text, setText] = useState('');
  const [results, setResults] = useState<Results>(EMPTY);
  const [loading, setLoading] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const debouncedRequest = useDebounce(() => {
    // the field was cleared or a result was picked while this was waiting
    if (!text) {
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    useClientAPI({
      class: 'search',
      function: 'search',
      arguments: { organization_id, division_id, name: text, team, player, coach },
    }, { signal: controller.signal }).then((response) => {
      // an abort can land after the response did
      if (controller.signal.aborted) {
        return;
      }
      setResults({
        teams: (response && response.teams) || [],
        players: (response && response.players) || [],
        coaches: (response && response.coaches) || [],
      });
      setLoading(false);
    }).catch(() => {
      if (controller.signal.aborted) {
        return;
      }
      setResults(EMPTY);
      setLoading(false);
    });
  }, 200);

  useEffect(() => {
    return () => abortControllerRef.current?.abort();
  }, []);

  const search = (newText: string) => {
    abortControllerRef.current?.abort();
    setText(newText);
    setLoading(Boolean(newText));

    if (newText) {
      debouncedRequest();
    } else {
      setResults(EMPTY);
    }
  };

  /** Closest name first */
  const sort = (options: AutocompleteOption[]) => {
    return options.sort((a, b) => Textor.levenshtein(text, a.label) - Textor.levenshtein(text, b.label));
  };

  const teamOptions = sort(results.teams.map((row) => ({ value: row.team_id, label: row.name_short || row.name })));
  const playerOptions = sort(results.players.map((row) => ({ value: row.player_id, label: getPersonLabel(row) })));
  const coachOptions = sort(results.coaches.map((row) => ({ value: row.coach_id, label: getPersonLabel(row) })));

  const hasResults = teamOptions.length + playerOptions.length + coachOptions.length > 0;

  return {
    ...results,
    text,
    teamOptions,
    playerOptions,
    coachOptions,
    reset: () => search(''),
    /** Spread these on the Autocomplete */
    searchProps: {
      onSearch: search,
      // the last results stay up while the next ones load, or the menu flickers on every key
      loading: loading && !hasResults,
      noOptionsText: text ? 'No results...' : 'Type to search',
      variant: 'filled' as const,
      clear: true,
      // the arrow says a list is waiting, and here there is none until something is typed
      rightIcon: undefined,
    },
  };
};

export default useEntitySearch;
