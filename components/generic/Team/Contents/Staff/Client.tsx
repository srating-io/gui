'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LinearProgress, Typography, useTheme } from '@esmalley/react-material-ui';
import { Team } from '@srating-io/types';
import Organization from '@/components/helpers/Organization';
import { DEFAULT_FILTERS, getMinPossessions, getStints, LineupFilters, LineupSize } from '@/components/helpers/Lineup';
import { useAppSelector } from '@/redux/hooks';
import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import FeatureLink from '@/components/generic/Features/FeatureLink';
import OptionPicker from '@/components/generic/OptionPicker';
import Lineups from './Lineups';
import OnOff from './OnOff';
import Planner from './Planner';
import Settings, { ActiveSettings } from './Settings';

const ClientSkeleton = () => {
  const theme = useTheme();
  return (
    <div style = {{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: `calc(100vh - ${footerNavigationHeight + headerBarHeight + 200}px)`,
    }}>
      <LinearProgress color = {theme.secondary.main} containerStyle = {{ width: '50%' }} />
    </div>
  );
};

const GAME_OPTIONS = [
  { value: 'all', label: 'All games' },
  { value: '5', label: 'Last 5 games' },
  { value: '10', label: 'Last 10 games' },
];

const SIZE_OPTIONS = [
  { value: '5', label: '5-man lineups' },
  { value: '4', label: '4-man groups' },
  { value: '3', label: '3-man groups' },
  { value: '2', label: '2-man groups' },
];

const getLabel = (options: { value: string; label: string }[], value: string) => options.find((option) => option.value === value)?.label;

const Client = (
  { organization_id, division_id, team_id, season, data, planner }:
  {
    organization_id: string;
    division_id: string;
    team_id: string;
    season: number;
    data: Team.getLineupsResults;
    /** Null when viewing a past season. */
    planner: Team.getPlannerResults | null;
  },
) => {
  const theme = useTheme();
  const searchParams = useSearchParams();
  const subview = searchParams?.get('subview') === 'onoff' ? 'onoff' : 'lineups';
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const sport = Organization.getPath({ organizations, organization_id });

  const [filters, setFilters] = useState<LineupFilters>(DEFAULT_FILTERS);
  const updateFilters = (changes: Partial<LineupFilters>) => setFilters((current) => ({ ...current, ...changes }));

  const lineupData = data && !('error' in data) ? data : null;
  const stints = useMemo(() => (lineupData ? getStints(lineupData, filters) : []), [lineupData, filters]);

  if (searchParams?.get('subview') === 'planner') {
    if (planner && 'teams' in planner && team_id in planner.teams) {
      return <Planner organization_id = {organization_id} division_id = {division_id} season = {season} team_id = {team_id} sport = {sport} data = {planner} />;
    }
    return (
      <Typography type = 'body1' style = {{ textAlign: 'center', margin: '20px 0px' }}>
        {planner ? 'The planner is not available right now.' : 'The planner works from the current season. Switch to it to plan the next one.'}
      </Typography>
    );
  }

  if (!lineupData) {
    return <Typography type = 'body1' style = {{ textAlign: 'center', margin: '20px 0px' }}>Lineups are not available right now.</Typography>;
  }

  if (!lineupData.coverage.complete) {
    return (
      <Typography type = 'body1' style = {{ textAlign: 'center', margin: '20px 0px' }}>
        No lineups yet. They are rebuilt from each game&apos;s official play-by-play after it ends.
      </Typography>
    );
  }

  const gamesUsed = new Set(stints.map((stint) => stint.game_id)).size;

  const minPossessions = getMinPossessions(filters, gamesUsed);
  const games = filters.lastGames ? String(filters.lastGames) : 'all';
  const size = String(filters.size);

  return (
    <div style = {{ maxWidth: 900, margin: 'auto', padding: '10px 5px' }}>
      <Typography type = 'body1'>
        {subview === 'lineups' ?
          'How the team scores and defends with each group on the floor.' :
          'How much better or worse the team is with each player on the floor.'}
      </Typography>

      <div style = {{ display: 'flex', alignItems: 'center', margin: '4px 0px' }}>
        <OptionPicker
          isRadio
          buttonName = {getLabel(GAME_OPTIONS, games)}
          options = {GAME_OPTIONS}
          selected = {[games]}
          actionHandler = {(value) => updateFilters({ lastGames: value === 'all' ? null : Number(value) })}
        />
        {subview === 'lineups' ? (
          <OptionPicker
            isRadio
            buttonName = {getLabel(SIZE_OPTIONS, size)}
            options = {SIZE_OPTIONS}
            selected = {[size]}
            actionHandler = {(value) => updateFilters({ size: Number(value) as LineupSize })}
          />
        ) : ''}
        <div style = {{ marginLeft: 'auto' }}>
          <Settings filters = {filters} onChange = {updateFilters} />
        </div>
      </div>

      <ActiveSettings filters = {filters} onChange = {updateFilters} />

      {subview === 'lineups' ?
        <Lineups players = {lineupData.players} stints = {stints} size = {filters.size} minPossessions = {minPossessions} sport = {sport} /> :
        <OnOff players = {lineupData.players} stints = {stints} minPossessions = {minPossessions} sport = {sport} />}

      <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginTop: 10 }}>
        {`From ${gamesUsed} of ${lineupData.coverage.played} games. `}
        <FeatureLink href = '/features/staff'><>How the staff tools work</></FeatureLink>
      </Typography>
    </div>
  );
};

export { Client, ClientSkeleton };
