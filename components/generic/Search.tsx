'use client';

import Url from '@/components/helpers/Url';

import { useRef, useState } from 'react';
import useDebounce from '@/components/hooks/useDebounce';

import { useClientAPI } from '../clientAPI';
import { useAppSelector } from '@/redux/hooks';
import Organization from '../helpers/Organization';
import Division from '../helpers/Division';
import { Color, Textor } from '@esmalley/ts-utils';
import { useNavigation } from '../hooks/useNavigation';
import { MenuOption, Search as SearchBar, useTheme } from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';



const Search = (
  { onRouter, focus }:
  { onRouter?: () => void; focus: boolean },
) => {
  const navigation = useNavigation();
  const theme = useTheme();
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const path = Organization.getPath({ organizations, organization_id });

  const abortControllerRef = useRef<AbortController | null>(null);

  let division_id: string | null = null;

  if (Organization.getCBBID() === organization_id) {
    division_id = Division.getD1();
  } else if (Organization.getNBAID() === organization_id) {
    division_id = Division.getNBA();
  } else if (Organization.getCFBID() === organization_id) {
    division_id = Division.getFBS();
  }


  type searchPlayer = General.Player & {
    begin: string;
    end: string;
  };

  type searchCoach = General.Coach & {
    begin: string;
    end: string;
  };

  const [value, setValue] = useState('');
  // const [autoCompleteValue, setAutoCompleteValue] = useState(null);
  const [teams, setTeams] = useState<General.Team[]>([]);
  const [players, setPlayers] = useState<searchPlayer[]>([]);
  const [coaches, setCoaches] = useState<searchCoach[]>([]);
  const conferences = useAppSelector((state) => state.dictionaryReducer.conference);
  const [loading, setLoading] = useState(false);

  const debouncedRequest = useDebounce(() => {
    // cleared while this was waiting
    if (!value) {
      return;
    }

    // Abort the previous request if it's still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create a new AbortController for this request
    const controller = new AbortController();
    abortControllerRef.current = controller;

    useClientAPI({
      class: 'search',
      function: 'search',
      arguments: {
        organization_id,
        division_id,
        name: value,
      },
    }, { signal: controller.signal }).then((response) => {
      setTeams((response && response.teams) || []);
      setPlayers((response && response.players) || []);
      setCoaches((response && response.coaches) || []);
      setLoading(false);
    }).catch((e) => {
      // Ignore the error if we intentionally aborted it
      if (e.name === 'AbortError') {
        return;
      }
      setTeams([]);
      setPlayers([]);
      setCoaches([]);
      setLoading(false);
    });
  }, 200);


  const handleClick = (option) => {
    if (!option || (!option.player_id && !option.team_id && !option.coach_id)) {
      return;
    }
    if (option && option.coach_id) {
      navigation.coach(Url.coach({ sport: path, coach: option }), onRouter);
    } else if (option && option.player_id) {
      navigation.player(Url.player({ sport: path, player: option }), onRouter);
    } else if (option && option.team_id) {
      navigation.team(Url.team({ sport: path, team: option }), onRouter);
    }
  };



  const teamOptions: MenuOption[] = teams.map((team) => {
    return {
      group: 'Teams',
      value: team.team_id,
      selectable: true,
      label: team.name_short || team.name,
      team_id: team.team_id,
      onSelect: handleClick,
    };
  });

  if (value.length) {
    teamOptions.sort((a, b) => {
      if (a.label && b.label) {
        return Textor.levenshtein(value, a.label) - Textor.levenshtein(value, b.label);
      }
      return 0;
    });
  }

  const playerOptions: MenuOption[] = players.map((player) => {
    return {
      group: 'Players',
      value: player.player_id,
      selectable: true,
      label: `${player.first_name} ${player.last_name} (${player.begin}-${player.end})`,
      player_id: player.player_id,
      onSelect: handleClick,
    };
  });

  if (value.length) {
    playerOptions.sort((a, b) => {
      if (a.label && b.label) {
        return Textor.levenshtein(value, a.label) - Textor.levenshtein(value, b.label);
      }
      return 0;
    });
  }

  const coachOptions: MenuOption[] = coaches.map((coach) => {
    return {
      group: 'Coaches',
      value: coach.coach_id,
      selectable: true,
      label: `${coach.first_name} ${coach.last_name} (${coach.begin}-${coach.end})`,
      coach_id: coach.coach_id,
      onSelect: handleClick,
    };
  });

  if (value.length) {
    coachOptions.sort((a, b) => {
      if (a.label && b.label) {
        return Textor.levenshtein(value, a.label) - Textor.levenshtein(value, b.label);
      }
      return 0;
    });
  }

  // todo include conferences in search, but needs to be filtered in js first
  // const conferenceOptions: MenuOption[] = Object.values(conferences).map((conference) => {
  //   return {
  //     group: 'Conference',
  //     coach_id: conference.conference_id,
  //     name: conference.name,
  //   };
  // });

  const handleChange = (text: string) => {
    setValue(text);

    if (!text) {
      abortControllerRef.current?.abort();
      setTeams([]);
      setPlayers([]);
      setCoaches([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    debouncedRequest();
  };


  return (
    <SearchBar
      value = {value}
      onChange = {handleChange}
      options = {[...teamOptions, ...playerOptions, ...coachOptions]}
      loading = {loading}
      noOptionsText = 'No results...'
      autoFocus = {focus}
      // the default fill all but matches the header in dark mode
      style = {{ height: 40, ...(theme.mode === 'dark' ? { backgroundColor: Color.alphaColor('#fff', 0.15) } : {}) }}
    />
  );
};

export default Search;
