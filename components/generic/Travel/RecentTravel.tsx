'use client';

import React from 'react';
import HelperLocation from '@/components/helpers/Location';
import { Typography, useTheme } from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';
import TeamSwatch from './TeamSwatch';
import TravelStrip, { getLegPlace, getLegTooltip } from './TravelStrip';
import { TRAVEL_WINDOW_DAYS, TravelLeg } from './legs';

/**
 * One team's trips over the window, one bar per game at its date, height = miles from the previous
 * venue. Every RecentTravel on a page shares `maxMiles`, so the bars compare across teams.
 */
const RecentTravel = (
  {
    name,
    color,
    legs,
    maxMiles,
    teams,
    locations,
  }:
  {
    name: string;
    color: string;
    legs: TravelLeg[];
    maxMiles: number;
    teams: General.Teams;
    locations: General.Locations;
  },
) => {
  const theme = useTheme();

  const prior = legs.filter((leg) => !leg.is_current);
  const priorGames = prior.filter((leg) => !leg.is_return);
  const current = legs.find((leg) => leg.is_current) || null;
  const last = priorGames.length ? priorGames[priorGames.length - 1] : null;
  const wentHomeAfterLast = Boolean(last && prior.some((leg) => leg.is_return && leg.days_before < last.days_before));
  // the trip to this game included, the same total the head to head rows show
  const windowMiles = legs.reduce((sum, leg) => sum + (leg.miles || 0), 0);

  // selective labels: this trip, and the longest one before it
  const longest = prior.reduce<TravelLeg | null>((best, leg) => ((leg.miles || 0) > (best?.miles || 0) ? leg : best), null);

  const getPlace = (location_id: string | null) => getLegPlace(location_id, locations);

  const getHeadline = (): string => {
    if (!last) {
      return `No games in the last ${TRAVEL_WINDOW_DAYS} days`;
    }

    const when = last.days_before === 1 ? 'yesterday' : `${last.days_before} days ago`;

    if (last.miles === null) {
      return `Played ${when}, venue unknown`;
    }

    if (last.miles === 0) {
      // the latest trip home before that game, which is the travel worth mentioning
      const returned = prior.filter((leg) => leg.is_return && leg.days_before > last.days_before).pop();

      if (last.at_home && returned && returned.miles) {
        return `Played at home ${when}, after ${HelperLocation.formatMiles(returned.miles)} back from ${getPlace(returned.from_location_id)}`;
      }

      return last.at_home ? `Played at home ${when}` : `Played in ${getPlace(last.location_id)} again ${when}`;
    }

    if (last.at_home) {
      return `Traveled ${HelperLocation.formatMiles(last.miles)} home from ${getPlace(last.from_location_id)} ${when}`;
    }

    if (wentHomeAfterLast) {
      return `Played in ${getPlace(last.location_id)} ${when}, then went home`;
    }

    return `Traveled ${HelperLocation.formatMiles(last.miles)} to ${getPlace(last.location_id)} ${when}`;
  };

  return (
    <div style = {{ marginTop: 12 }}>
      <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
        <div style = {{ display: 'flex', alignItems: 'center' }}>
          <TeamSwatch color = {color} />
          <Typography type = 'body1' style = {{ fontWeight: 600 }}>{name}</Typography>
        </div>
        <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
          {legs.length ? `${HelperLocation.formatMiles(windowMiles)} in ${TRAVEL_WINDOW_DAYS} days` : ''}
        </Typography>
      </div>
      <Typography type = 'body2'>{getHeadline()}</Typography>
      <TravelStrip
        label = {name}
        color = {color}
        legs = {legs}
        maxMiles = {maxMiles}
        domainFrom = {TRAVEL_WINDOW_DAYS}
        domainTo = {0}
        ticks = {[
          { days: TRAVEL_WINDOW_DAYS, label: `${TRAVEL_WINDOW_DAYS}d ago`, shift: '0%' },
          { days: TRAVEL_WINDOW_DAYS / 2, label: `${TRAVEL_WINDOW_DAYS / 2}d ago`, shift: '-50%' },
          { days: 0, label: current ? 'This game' : 'Today', shift: '-100%' },
        ]}
        isDashed = {(leg) => leg.is_current}
        isLabeled = {(leg) => leg.is_current || leg === longest}
        getTooltip = {(leg) => getLegTooltip(leg, teams, locations)}
      />
    </div>
  );
};

export default RecentTravel;
