'use client';

import { useRef, useState } from 'react';

import CloseIcon from '@esmalley/react-material-icons/Close';

import useDebounce from '@/components/hooks/useDebounce';
import { useClientAPI } from '@/components/clientAPI';
import useCompareURL from '../useCompareURL';
import { Textor } from '@esmalley/ts-utils';
import { IconButton, MenuOption, Search, Tooltip } from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';

/** The search that fills one side. `onCancel` is there when the side already has a team to go back to. */
const TeamPicker = (
  { organization_id, division_id, side, other_team_id, onPick, onCancel }:
  {
    organization_id: string;
    division_id: string;
    side: 'home' | 'away';
    /** The team on the other side, left out of the results. */
    other_team_id: string | null;
    onPick?: () => void;
    onCancel?: () => void;
  },
) => {
  const updateURL = useCompareURL();

  const [value, setValue] = useState('');
  const [teams, setTeams] = useState<General.Team[]>([]);
  const [loading, setLoading] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const debouncedRequest = useDebounce(() => {
    // cleared while this was waiting
    if (!value) {
      return;
    }

    // Abort the previous request if it's still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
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

  const handleSelect = (option: MenuOption) => {
    const team_id = option && option.value ? String(option.value) : null;

    if (!team_id) {
      return;
    }

    updateURL(side === 'home' ?
      { home_team_id: team_id, home_player_id: null } :
      { away_team_id: team_id, away_player_id: null });

    if (onPick) {
      onPick();
    }
  };

  const options: MenuOption[] = teams
    .filter((team) => team.team_id !== other_team_id)
    .map((team) => ({
      value: team.team_id,
      selectable: true,
      label: team.name_short || team.name,
      onSelect: handleSelect,
    }))
    .sort((a, b) => Textor.levenshtein(value, a.label || '') - Textor.levenshtein(value, b.label || ''));

  const label = side === 'home' ? 'Pick a home team' : 'Pick an away team';

  return (
    <div style = {{ display: 'flex', alignItems: 'center', width: '100%' }}>
      <div style = {{ flex: 1, minWidth: 0 }}>
        <Search
          value = {value}
          options = {options}
          loading = {loading}
          placeholder = {label}
          ariaLabel = {label}
          autoFocus = {Boolean(onCancel)}
          style = {{ height: 40 }}
          menuStyle = {{ minWidth: 220 }}
          onChange = {(text) => {
            setValue(text);
            if (!text) {
              setTeams([]);
              setLoading(false);
            } else {
              setLoading(true);
              debouncedRequest();
            }
          }}
        />
      </div>
      {
        onCancel ?
          <Tooltip onClickRemove text = 'Keep this team'>
            <IconButton aria-label = 'Keep this team' value = {`cancel-${side}`} onClick = {onCancel} icon = {<CloseIcon style = {{ fontSize: 20 }} />} />
          </Tooltip>
          : ''
      }
    </div>
  );
};

export default TeamPicker;
