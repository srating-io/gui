'use client';

import React, { useMemo } from 'react';
import HelperLocation from '@/components/helpers/Location';
import FlightIcon from '@esmalley/react-material-icons/Flight';
import {
  Columns, Paper, Slab, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';
import TravelStrip, { getLegPlace, getLegTooltip } from './TravelStrip';
import {
  getUpcomingWindowLegs, isUpcoming, TeamTravel, TravelLeg, UPCOMING_LOOKBACK_DAYS, UPCOMING_WINDOW_DAYS,
} from './legs';
import { getUpcomingStats } from './stats';

const padding = 16;

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/**
 * The travel a team's schedule still holds: the next three weeks of trips, with the last week for
 * context, so a staff can see a long road swing or a short turnaround coming.
 */
const UpcomingTravel = (
  {
    color,
    travel,
    teams,
    locations,
    final_game_ids,
    style,
  }:
  {
    color: string;
    travel: TeamTravel;
    teams: General.Teams;
    locations: General.Locations;
    final_game_ids: Set<string>;
    style?: React.CSSProperties;
  },
) => {
  const theme = useTheme();

  const stats = useMemo(() => getUpcomingStats(travel, locations, final_game_ids), [travel, locations, final_game_ids]);
  const legs = getUpcomingWindowLegs(travel.legs);
  const maxMiles = Math.max(1, ...legs.map((leg) => leg.miles || 0));

  const isAhead = (leg: TravelLeg) => isUpcoming(leg, final_game_ids);
  const longestPast = legs.filter((leg) => !isAhead(leg)).reduce<TravelLeg | null>((best, leg) => ((leg.miles || 0) > (best?.miles || 0) ? leg : best), null);

  const getHeadline = (): string => {
    if (!stats.games) {
      return `No games in the next ${UPCOMING_WINDOW_DAYS} days`;
    }

    const parts = [
      `${plural(stats.games, 'game')}, ${stats.away_games} away from home`,
      HelperLocation.formatMiles(stats.miles),
    ];

    if (stats.zone_changes) {
      parts.push(plural(stats.zone_changes, 'time-zone change'));
    }

    if (stats.back_to_backs) {
      parts.push(plural(stats.back_to_backs, 'back-to-back'));
    }

    return `Next ${UPCOMING_WINDOW_DAYS} days: ${parts.join(' · ')}`;
  };

  const getLongest = (): string => {
    if (!stats.longest || !stats.longest.miles) {
      return '-';
    }

    const miles = HelperLocation.formatMiles(stats.longest.miles);

    if (stats.longest.is_return) {
      return `${miles} home from ${getLegPlace(stats.longest.from_location_id, locations)}`;
    }

    return `${miles} to ${getLegPlace(stats.longest.location_id, locations)}`;
  };

  const getRest = (): string => {
    if (stats.shortest_rest === null) {
      return '-';
    }

    return plural(stats.shortest_rest, 'day');
  };

  return (
    <div style = {style}>
      <Paper title = 'Upcoming travel' titleIcon = {<FlightIcon style = {{ color: theme.info.main, fontSize: 24 }} />} style = {{ padding, textAlign: 'left' }}>
        <Typography type = 'body1'>{getHeadline()}</Typography>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block' }}>
          Straight-line miles, dashed is still to come{stats.unplaced ? `. ${plural(stats.unplaced, 'venue')} not announced yet` : ''}
        </Typography>

        <Columns numberOfColumns = {4} breakPoint = {500} style = {{ marginTop: 12 }}>
          <Slab label = 'Last 14 days' primary = {HelperLocation.formatMiles(stats.miles_last_14)} />
          <Slab label = {`Next ${UPCOMING_WINDOW_DAYS} days`} primary = {HelperLocation.formatMiles(stats.miles)} />
          <Slab label = 'Shortest rest' primary = {getRest()} />
          <Slab label = 'Longest trip' primary = {getLongest()} />
        </Columns>

        <TravelStrip
          label = 'Upcoming travel'
          color = {color}
          legs = {legs}
          maxMiles = {maxMiles}
          domainFrom = {UPCOMING_LOOKBACK_DAYS}
          domainTo = {-UPCOMING_WINDOW_DAYS}
          divider = {0}
          ticks = {[
            { days: UPCOMING_LOOKBACK_DAYS, label: `${UPCOMING_LOOKBACK_DAYS}d ago`, shift: '0%' },
            { days: 0, label: 'Today', shift: '-50%' },
            { days: -7, label: 'In 7d', shift: '-50%' },
            { days: -14, label: 'In 14d', shift: '-50%' },
            { days: -UPCOMING_WINDOW_DAYS, label: `In ${UPCOMING_WINDOW_DAYS}d`, shift: '-100%' },
          ]}
          isDashed = {isAhead}
          isLabeled = {(leg) => leg === stats.longest || leg === longestPast}
          getTooltip = {(leg) => getLegTooltip(leg, teams, locations)}
        />
      </Paper>
    </div>
  );
};

export default UpcomingTravel;
