'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Chip, LinearProgress, Typography, useTheme } from '@esmalley/react-material-ui';
import { Team } from '@srating-io/types';
import Organization from '@/components/helpers/Organization';
import { DEFAULT_FILTERS, getStints, LineupFilters, LineupSize } from '@/components/helpers/Lineup';
import { useAppSelector } from '@/redux/hooks';
import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import Lineups from './Lineups';
import OnOff from './OnOff';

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

/** One row of filter chips under a small label. */
const FilterRow = <T, >(
  { label, options, value, onChange }:
  { label: string; options: [string, T][]; value: T; onChange: (value: T) => void },
) => {
  const theme = useTheme();
  return (
    <div style = {{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
      <Typography type = 'caption' style = {{ color: theme.text.secondary, width: 90 }}>{label}</Typography>
      {options.map(([title, option]) => (
        <Chip key = {title} title = {title} value = {title} filled = {option === value} onClick = {() => onChange(option)} style = {{ margin: '2px 4px 2px 0px' }} />
      ))}
    </div>
  );
};

const Client = ({ organization_id, data }: { organization_id: string; data: Team.getLineupsResults }) => {
  const theme = useTheme();
  const searchParams = useSearchParams();
  const subview = searchParams?.get('subview') === 'onoff' ? 'onoff' : 'lineups';
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const sport = Organization.getPath({ organizations, organization_id });

  const [filters, setFilters] = useState<LineupFilters>(DEFAULT_FILTERS);
  const setFilter = <K extends keyof LineupFilters>(key: K, value: LineupFilters[K]) => setFilters({ ...filters, [key]: value });

  const lineupData = data && !('error' in data) ? data : null;
  const stints = useMemo(() => (lineupData ? getStints(lineupData, filters) : []), [lineupData, filters]);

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

  return (
    <div style = {{ maxWidth: 1100, margin: 'auto', padding: '10px 5px' }}>
      <div style = {{ marginBottom: 10 }}>
        {subview === 'lineups' ? (
          <FilterRow<LineupSize> label = 'Players' options = {[['5', 5], ['4', 4], ['3', 3], ['2', 2]]} value = {filters.size} onChange = {(value) => setFilter('size', value)} />
        ) : ''}
        <FilterRow<Team.Quad | null> label = 'sRating quad' options = {[['All', null], ['Q1', 1], ['Q2', 2], ['Q3', 3], ['Q4', 4]]} value = {filters.quad} onChange = {(value) => setFilter('quad', value)} />
        <FilterRow<Team.LineupGameInfo['site'] | null> label = 'Site' options = {[['All', null], ['Home', 'home'], ['Away', 'away'], ['Neutral', 'neutral']]} value = {filters.site} onChange = {(value) => setFilter('site', value)} />
        <FilterRow<number | null> label = 'Games' options = {[['All', null], ['Last 5', 5], ['Last 10', 10]]} value = {filters.lastGames} onChange = {(value) => setFilter('lastGames', value)} />
        <FilterRow<number> label = 'Min poss' options = {[['0', 0], ['10', 10], ['25', 25], ['50', 50], ['100', 100]]} value = {filters.minPossessions} onChange = {(value) => setFilter('minPossessions', value)} />
        <FilterRow<boolean> label = 'Garbage time' options = {[['Excluded', true], ['Included', false]]} value = {filters.excludeGarbage} onChange = {(value) => setFilter('excludeGarbage', value)} />
      </div>

      <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 10 }}>
        {`Built from ${gamesUsed} of ${lineupData.coverage.played} games, from our own rebuild of who was on the floor in each game's official play-by-play. ` +
          'Ratings are points per 100 possessions, raw: not adjusted for opponents or teammates, so read them beside the possessions. ' +
          'Garbage time is the 2nd half when up 25+ with 10:00 left, 20+ with 5:00 or 15+ with 2:00. Quads are sRating quadrants, from our rank, not the NCAA NET.'}
      </Typography>

      {subview === 'lineups' ?
        <Lineups data = {lineupData} stints = {stints} filters = {filters} sport = {sport} /> :
        <OnOff data = {lineupData} stints = {stints} filters = {filters} sport = {sport} />}
    </div>
  );
};

export { Client, ClientSkeleton };
