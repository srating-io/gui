'use client';

import Url from '@/components/helpers/Url';

import useEntitySearch from '@/components/hooks/useEntitySearch';
import SearchIcon from '@esmalley/react-material-icons/Search';

import { useAppSelector } from '@/redux/hooks';
import Organization from '../helpers/Organization';
import Division from '../helpers/Division';
import { Color } from '@esmalley/ts-utils';
import { useNavigation } from '../hooks/useNavigation';
import { Autocomplete, AutocompleteOption, useTheme } from '@esmalley/react-material-ui';



const Search = (
  { onRouter, focus }:
  { onRouter?: () => void; focus: boolean },
) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const path = Organization.getPath({ organizations, organization_id });

  let division_id: string | null = null;

  if (Organization.getCBBID() === organization_id) {
    division_id = Division.getD1();
  } else if (Organization.getNBAID() === organization_id) {
    division_id = Division.getNBA();
  } else if (Organization.getCFBID() === organization_id) {
    division_id = Division.getFBS();
  }

  const {
    text, teams, players, coaches, teamOptions, playerOptions, coachOptions, searchProps, reset,
  } = useEntitySearch({ organization_id, division_id });

  const handlePick = (option: AutocompleteOption | null) => {
    if (!option) {
      return;
    }

    const { value } = option;
    const coach = coaches.find((row) => row.coach_id === value);
    const player = players.find((row) => row.player_id === value);
    const team = teams.find((row) => row.team_id === value);

    if (coach) {
      navigation.coach(Url.coach({ sport: path, coach }), onRouter);
    } else if (player) {
      navigation.player(Url.player({ sport: path, player }), onRouter);
    } else if (team) {
      navigation.team(Url.team({ sport: path, team }), onRouter);
    }

    reset();
  };

  // todo include conferences in search, but needs to be filtered in js first
  // const conferenceOptions: AutocompleteOption[] = Object.values(conferences).map((conference) => {
  //   return {
  //     group: 'Conference',
  //     coach_id: conference.conference_id,
  //     name: conference.name,
  //   };
  // });

  const options: AutocompleteOption[] = [
    ...teamOptions.map((option) => ({ ...option, group: 'Teams' })),
    ...playerOptions.map((option) => ({ ...option, group: 'Players' })),
    ...coachOptions.map((option) => ({ ...option, group: 'Coaches' })),
  ];

  const standardWidth = 200;
  const expandedWidth = 250;

  const containerStyle: Record<string, unknown> = {
    height: 35,
    borderRadius: '4px',
    backgroundColor: Color.alphaColor('#fff', 0.15),
    '&:hover': {
      backgroundColor: Color.alphaColor('#fff', 0.25),
    },
    transition: 'width 300ms cubic-bezier(0.4, 0, 0.2, 1) 0ms',
    width: '100%',
    '@media (min-width:600px)': {
      width: text ? expandedWidth : standardWidth,
      '&:focus': {
        width: expandedWidth,
      },
    },
  };

  // spread, since the types leave autoFocus out even though it is passed on
  const inputProps = { ...searchProps, autoFocus: focus };

  const placeholderStyle: Record<string, unknown> = {};
  const clearIconStyle: Record<string, unknown> = {};
  const searchIconStyle: Record<string, unknown> = {
    fontSize: 24,
  };

  if (theme.mode === 'light') {
    placeholderStyle.color = '#fff';
    containerStyle.color = '#fff';
    clearIconStyle.color = theme.grey[300];
    searchIconStyle.color = '#fff';
  }


  return (
    <div>
      <Autocomplete
        {...inputProps}
        // null, so the box is empty again once a page has been picked
        value = {null}
        options = {options}
        onChange = {(_, option) => handlePick(option)}
        onBlur = {reset}
        style = {containerStyle}
        placeholderStyle = {placeholderStyle}
        clearIconStyle = {clearIconStyle}
        placeholder = 'Search'
        showError = {false}
        transformPlaceholder = {false}
        icon = {<SearchIcon style = {searchIconStyle} />}
      />
    </div>
  );
};

export default Search;

