'use client';

import { useRef, useState } from 'react';

import useDebounce from '@/components/hooks/useDebounce';
import { useClientAPI } from '@/components/clientAPI';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/compare-slice';
import useCompareURL from '../useCompareURL';
import { Textor } from '@esmalley/ts-utils';
import { MenuOption, Search as SearchBar } from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';

/**
 * One search for both sides. It fills whichever side is empty, away first, and once both have a team
 * each pick replaces the side the last one did not.
 *
 * It keeps focus while a side is still empty, so two teams can be typed back to back.
 */
const Search = (
  { organization_id, division_id, autoFocus }:
  { organization_id: string; division_id: string; autoFocus: boolean; },
) => {
  const dispatch = useAppDispatch();
  const updateURL = useCompareURL();

  const home_team_id = useAppSelector((state) => state.compareReducer.home_team_id);
  const away_team_id = useAppSelector((state) => state.compareReducer.away_team_id);
  const next_search = useAppSelector((state) => state.compareReducer.next_search);

  const [value, setValue] = useState('');
  const [teams, setTeams] = useState<General.Team[]>([]);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  let side = next_search || 'away';

  if (!away_team_id) {
    side = 'away';
  } else if (!home_team_id) {
    side = 'home';
  }

  const other_team_id = side === 'away' ? home_team_id : away_team_id;

  const debouncedRequest = useDebounce(() => {
    // cleared or picked while this was waiting
    if (!value) {
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    useClientAPI({
      class: 'search',
      function: 'search',
      arguments: {
        organization_id,
        division_id,
        name: value,
        team: 1,
        player: 0,
      },
    }, { signal: controller.signal }).then((response) => {
      setTeams((response && response.teams) || []);
      setLoading(false);
    }).catch((e) => {
      // Ignore the error if we intentionally aborted it
      if (e.name === 'AbortError') {
        return;
      }
      setTeams([]);
      setLoading(false);
    });
  }, 200);

  const handleChange = (text: string) => {
    // whatever is still on its way answers the text before this one
    abortControllerRef.current?.abort();
    setValue(text);

    if (text) {
      setLoading(true);
      debouncedRequest();
    } else {
      setTeams([]);
      setLoading(false);
    }
  };

  const handlePick = (option: MenuOption) => {
    const team_id = String(option.value);

    handleChange('');
    updateURL(side === 'away' ?
      { away_team_id: team_id, away_player_id: null } :
      { home_team_id: team_id, home_player_id: null });
    dispatch(setDataKey({ key: 'next_search', value: side === 'away' ? 'home' : 'away' }));

    if (other_team_id) {
      inputRef.current?.blur();
    } else {
      inputRef.current?.focus();
    }
  };

  const options: MenuOption[] = teams
    .filter((team) => team.team_id !== other_team_id)
    .map((team) => ({
      value: team.team_id,
      selectable: true,
      label: team.name_short || team.name,
      onSelect: handlePick,
    }))
    .sort((a, b) => Textor.levenshtein(value, a.label || '') - Textor.levenshtein(value, b.label || ''));

  return (
    <SearchBar
      ref = {inputRef}
      value = {value}
      options = {options}
      loading = {loading}
      placeholder = 'Add a team'
      autoFocus = {autoFocus}
      style = {{ height: 40 }}
      onChange = {handleChange}
      // enter takes the closest match, once the results are for what is typed
      onSubmit = {() => {
        if (!loading && options.length) {
          handlePick(options[0]);
        }
      }}
    />
  );
};

export default Search;
