'use client';

import React from 'react';
import HelperLocation from '@/components/helpers/Location';
import HelperTeam from '@/components/helpers/Team';
import { Tooltip, Typography, useTheme } from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';
import { RouteSwatch } from './TravelMap';
import { TRAVEL_WINDOW_DAYS, TravelLeg } from './travelData';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// a YYYY-MM-DD string, read without a time zone so it never slips a day
export const formatDay = (date: string) => `${MONTHS[Number(date.slice(5, 7)) - 1]} ${Number(date.slice(8, 10))}`;

export const formatMiles = (miles: number) => `${Math.round(miles).toLocaleString()} mi`;

const PLOT_HEIGHT = 64;
const LABEL_HEIGHT = 16;
const BAR_WIDTH = 10;
const HIT_WIDTH = 24;

/**
 * One team's trips over the window, one bar per game at its date, height = miles from the previous
 * venue. Every TravelLog on a page shares `maxMiles`, so the bars compare across teams.
 */
const TravelLog = (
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
  // the team's color, the same one its line and map route wear
  const barColor = color;
  const axisColor = theme.mode === 'light' ? theme.grey[400] : theme.grey[700];

  const prior = legs.filter((leg) => !leg.is_current);
  const priorGames = prior.filter((leg) => !leg.is_return);
  const current = legs.find((leg) => leg.is_current) || null;
  const last = priorGames.length ? priorGames[priorGames.length - 1] : null;
  const wentHomeAfterLast = Boolean(last && prior.some((leg) => leg.is_return && leg.days_before < last.days_before));
  // the trip to this game included, the same total the head to head rows show
  const windowMiles = legs.reduce((sum, leg) => sum + (leg.miles || 0), 0);

  // selective labels: this trip, and the longest one before it
  const longest = prior.reduce<TravelLeg | null>((best, leg) => ((leg.miles || 0) > (best?.miles || 0) ? leg : best), null);

  const getOpponent = (leg: TravelLeg) => {
    const team = leg.opponent_team_id ? teams[leg.opponent_team_id] : null;
    return team ? new HelperTeam({ team }).getNameShort() : 'Unknown';
  };

  const getPlace = (location_id: string | null) => {
    const location = location_id ? locations[location_id] : null;
    return HelperLocation.getCityState(location) || (location && location.name) || 'unknown venue';
  };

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
        return `Played at home ${when}, after ${formatMiles(returned.miles)} back from ${getPlace(returned.from_location_id)}`;
      }

      return last.at_home ? `Played at home ${when}` : `Played in ${getPlace(last.location_id)} again ${when}`;
    }

    if (last.at_home) {
      return `Traveled ${formatMiles(last.miles)} home from ${getPlace(last.from_location_id)} ${when}`;
    }

    if (wentHomeAfterLast) {
      return `Played in ${getPlace(last.location_id)} ${when}, then went home`;
    }

    return `Traveled ${formatMiles(last.miles)} to ${getPlace(last.location_id)} ${when}`;
  };

  const getTooltip = (leg: TravelLeg) => {
    const miles = leg.miles === null ? 'distance unknown' : `${formatMiles(leg.miles)} from ${getPlace(leg.from_location_id)}`;

    if (leg.is_return) {
      return `${formatDay(leg.start_date)} · Back home · ${miles}`;
    }

    return `${leg.is_current ? 'This game' : formatDay(leg.start_date)} · ${leg.at_home ? 'vs' : '@'} ${getOpponent(leg)} in ${getPlace(leg.location_id)} · ${miles}`;
  };

  const getLeft = (days_before: number) => `${((TRAVEL_WINDOW_DAYS - days_before) / TRAVEL_WINDOW_DAYS) * 100}%`;

  // short trips still need enough bar to read, the dashed one most of all
  const getBarHeight = (leg: TravelLeg) => Math.max(((leg.miles || 0) / (maxMiles || 1)) * PLOT_HEIGHT, leg.is_current ? 14 : 6);

  const getMark = (leg: TravelLeg) => {
    if (leg.miles === null) {
      return <Typography type = 'caption' style = {{ color: theme.text.secondary, lineHeight: '12px' }}>?</Typography>;
    }

    if (leg.miles === 0) {
      return <div style = {{ width: 6, height: 6, borderRadius: '50%', backgroundColor: theme.text.secondary }} />;
    }

    if (leg.is_current) {
      return (
        <div style = {{
          position: 'relative',
          width: BAR_WIDTH + 2,
          height: getBarHeight(leg),
          borderRadius: '4px 4px 0px 0px',
          border: `2px dashed ${barColor}`,
          borderBottom: 'none',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}>
          <div style = {{ position: 'absolute', inset: 0, backgroundColor: barColor, opacity: 0.35 }} />
        </div>
      );
    }

    return (
      <div style = {{
        width: BAR_WIDTH,
        height: getBarHeight(leg),
        borderRadius: '4px 4px 0px 0px',
        backgroundColor: barColor,
      }} />
    );
  };

  const getLabel = (leg: TravelLeg) => {
    if (leg.miles === null || leg.miles === 0 || (!leg.is_current && leg !== longest)) {
      return null;
    }

    return (
      <Typography type = 'caption' style = {{
        position: 'absolute', bottom: getBarHeight(leg) + 2, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', color: theme.text.primary, lineHeight: '14px',
      }}>
        {formatMiles(leg.miles)}
      </Typography>
    );
  };

  return (
    <div style = {{ marginTop: 12 }}>
      <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
        <div style = {{ display: 'flex', alignItems: 'center' }}>
          <RouteSwatch color = {color} />
          <Typography type = 'body1' style = {{ fontWeight: 600 }}>{name}</Typography>
        </div>
        <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
          {legs.length ? `${formatMiles(windowMiles)} in ${TRAVEL_WINDOW_DAYS} days` : ''}
        </Typography>
      </div>
      <Typography type = 'body2'>{getHeadline()}</Typography>
      <div
        role = 'img'
        aria-label = {`${name}: ${legs.map(getTooltip).join('; ')}`}
        style = {{ position: 'relative', height: PLOT_HEIGHT + LABEL_HEIGHT, margin: `8px ${HIT_WIDTH / 2}px 0px ${HIT_WIDTH / 2}px`, borderBottom: `1px solid ${axisColor}` }}
      >
        {legs.map((leg) => (
          <Tooltip key = {leg.game_id} text = {getTooltip(leg)} position = 'top'>
            <div style = {{
              position: 'absolute',
              left: getLeft(leg.days_before),
              bottom: 0,
              width: HIT_WIDTH,
              height: '100%',
              transform: 'translateX(-50%)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              alignItems: 'center',
              cursor: 'default',
            }}>
              <div style = {{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
                {getLabel(leg)}
                {getMark(leg)}
              </div>
            </div>
          </Tooltip>
        ))}
      </div>
      <div style = {{ position: 'relative', height: 16, margin: `2px ${HIT_WIDTH / 2}px 0px ${HIT_WIDTH / 2}px` }}>
        {[
          { days: TRAVEL_WINDOW_DAYS, label: `${TRAVEL_WINDOW_DAYS}d ago`, shift: '0%' },
          { days: TRAVEL_WINDOW_DAYS / 2, label: `${TRAVEL_WINDOW_DAYS / 2}d ago`, shift: '-50%' },
          { days: 0, label: current ? 'This game' : 'Today', shift: '-100%' },
        ].map((tick) => (
          <Typography key = {tick.days} type = 'caption' style = {{
            position: 'absolute', left: getLeft(tick.days), transform: `translateX(${tick.shift})`, whiteSpace: 'nowrap', color: theme.text.secondary, lineHeight: '16px',
          }}>
            {tick.label}
          </Typography>
        ))}
      </div>
    </div>
  );
};

export default TravelLog;
