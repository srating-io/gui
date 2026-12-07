'use client';

import React from 'react';
import CompareStatistic, { CompareStatisticRow } from '@/components/generic/CompareStatistic';
import { Typography, useTheme } from '@esmalley/react-material-ui';
import TeamSwatch from './TeamSwatch';
import HelperLocation from '@/components/helpers/Location';
import { TravelStats } from './stats';

type Side = {
  name: string;
  color: string;
  stats: TravelStats;
};

type Metric = {
  id: keyof TravelStats;
  label: string;
  tooltip: string;
  // the side that is better rested gets the green, which for travel is almost always less of it
  sort: 'lower' | 'higher';
  format: (value: number) => string;
};

const plural = (value: number, unit: string) => `${value} ${unit}${value === 1 ? '' : 's'}`;

const METRICS: Metric[] = [
  {
    id: 'miles_7', label: 'Miles, 7d', tooltip: 'Miles traveled in the last 7 days, the trip to this game included', sort: 'lower', format: HelperLocation.formatMiles,
  },
  {
    id: 'miles_14', label: 'Miles, 14d', tooltip: 'Miles traveled in the last 14 days, the trip to this game included', sort: 'lower', format: HelperLocation.formatMiles,
  },
  {
    id: 'miles_season', label: 'Miles, season', tooltip: 'Miles traveled this season, through the trip to this game', sort: 'lower', format: HelperLocation.formatMiles,
  },
  {
    id: 'zone_hours_14', label: 'Time zones, 14d', tooltip: 'Hours of clock change crossed in the last 14 days, either direction', sort: 'lower', format: (value) => `${value} hr`,
  },
  {
    id: 'games_14', label: 'Games, 14d', tooltip: 'Games played in the 14 days before this one', sort: 'lower', format: (value) => String(value),
  },
  {
    id: 'rest_days', label: 'Rest', tooltip: 'Days since their last game', sort: 'higher', format: (value) => plural(value, 'day'),
  },
  {
    id: 'road_games', label: 'Road games', tooltip: 'Road and neutral site games this season, this one included', sort: 'lower', format: (value) => String(value),
  },
];

/**
 * The two teams' travel side by side, in the same rows the team matchup uses: away on the left,
 * home on the right, and the bar leans to whoever comes in fresher.
 */
const HeadToHead = ({ away, home }: { away: Side; home: Side }) => {
  const theme = useTheme();

  const rows: CompareStatisticRow[] = METRICS.map((metric) => {
    const getValue = (row: object) => {
      const value = (row as TravelStats)[metric.id];
      return typeof value === 'number' ? value : '-';
    };

    return {
      id: metric.id,
      numeric: true,
      organization_ids: [],
      graphable: false,
      sort: metric.sort,
      showDifference: false,
      leftRow: away.stats,
      rightRow: home.stats,
      getLabel: () => metric.label,
      getTooltip: () => metric.tooltip,
      getViews: () => [],
      getValue,
      getDisplayValue: (row: object) => {
        const value = getValue(row);
        return typeof value === 'number' ? metric.format(value) : '-';
      },
    };
  });

  return (
    <div>
      <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0px 5px' }}>
        {[away, home].map((side, index) => (
          <div key = {side.stats.team_id} style = {{ display: 'flex', alignItems: 'center', flexDirection: index ? 'row-reverse' : 'row' }}>
            <TeamSwatch color = {side.color} style = {index ? { marginRight: 0, marginLeft: 6 } : undefined} />
            <Typography type = 'body2' style = {{ fontWeight: 600, color: theme.text.primary }}>{side.name}</Typography>
          </div>
        ))}
      </div>
      <CompareStatistic rows = {rows} max = {0} paper = {false} />
    </div>
  );
};

export default HeadToHead;
