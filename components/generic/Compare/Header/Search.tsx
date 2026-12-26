'use client';

import { useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import SearchIcon from '@esmalley/react-material-icons/Search';

import useEntitySearch from '@/components/hooks/useEntitySearch';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/compare-slice';
import { Color } from '@esmalley/ts-utils';
import { Autocomplete } from '@esmalley/react-material-ui';

const Search = () => {
  const router = useRouter();
  const pathName = usePathname();
  const [isPending, startTransition] = useTransition();

  const dispatch = useAppDispatch();
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const division_id = useAppSelector((state) => state.organizationReducer.division_id);
  const home_team_id = useAppSelector((state) => state.compareReducer.home_team_id); // || searchParams?.get('home_team_id') || null;
  const away_team_id = useAppSelector((state) => state.compareReducer.away_team_id); // || searchParams?.get('away_team_id') || null;
  const next_search = useAppSelector((state) => state.compareReducer.next_search);

  const { teamOptions, searchProps, reset } = useEntitySearch({ organization_id, division_id, team: 1, player: 0 });

  const handleTeam = (new_team_id: string | null) => {
    if (new_team_id) {
      let key = next_search;

      if (!away_team_id) {
        key = 'away';
      } else if (!home_team_id) {
        key = 'home';
      }

      if (!key) {
        key = 'away';
      }

      if (key === 'away') {
        dispatch(setDataKey({ key: 'away_team_id', value: new_team_id }));
        dispatch(setDataKey({ key: 'next_search', value: 'home' }));
      } else if (key === 'home') {
        dispatch(setDataKey({ key: 'home_team_id', value: new_team_id }));
        dispatch(setDataKey({ key: 'next_search', value: 'away' }));
      }

      startTransition(() => {
        const current = new URLSearchParams(window.location.search);
        const search = current.toString();
        const query = search ? `?${search}` : '';
        router.replace(`${pathName}${query}`);
      });

      reset();
    }
  };

  const containerStyle = {
    height: 35,
    minWidth: 250,
    borderRadius: '4px',
    backgroundColor: Color.alphaColor('#fff', 0.15),
    '&:hover': {
      backgroundColor: Color.alphaColor('#fff', 0.25),
    },
    width: '100%',
  };

  return (
    <div>
      <Autocomplete
        {...searchProps}
        // null, so the box is empty again for the next team
        value = {null}
        options = {teamOptions}
        onChange = {(team_id) => handleTeam(team_id as string | null)}
        onBlur = {reset}
        style = {containerStyle}
        placeholder = 'Add a team'
        showError = {false}
        transformPlaceholder = {false}
        icon = {<SearchIcon style = {{ fontSize: 20 }} />}
      />
    </div>
  );
};

export default Search;

