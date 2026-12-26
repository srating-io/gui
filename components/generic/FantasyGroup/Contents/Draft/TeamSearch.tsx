'use client';

import useEntitySearch from '@/components/hooks/useEntitySearch';
import SearchIcon from '@esmalley/react-material-icons/Search';
import { Autocomplete, Inputs } from '@esmalley/react-material-ui';
import { Fantasy } from '@srating-io/types';


const TeamSearch = (
  {
    inputHandler,
    fantasy_group,
    handleSelect,
  }:
  {
    inputHandler: Inputs;
    fantasy_group: Fantasy.FantasyGroup;
    handleSelect: (team_id: string | null) => void;
  },
) => {
  const { teamOptions, searchProps, reset } = useEntitySearch({
    organization_id: fantasy_group.organization_id,
    division_id: fantasy_group.division_id,
    team: 1,
    player: 0,
    coach: 0,
  });

  return (
    <Autocomplete
      {...searchProps}
      inputHandler = {inputHandler}
      options = {teamOptions}
      placeholder = 'Team search'
      icon = {<SearchIcon style = {{ fontSize: 20 }} />}
      style = {{ borderRadius: 5 }}
      onChange = {(team_id) => {
        reset();
        handleSelect(team_id as string | null);
      }}
      onBlur = {reset}
    />
  );
};

export default TeamSearch;
