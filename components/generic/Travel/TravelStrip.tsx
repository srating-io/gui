'use client';

import React from 'react';
import HelperLocation from '@/components/helpers/Location';
import HelperTeam from '@/components/helpers/Team';
import { Tooltip, Typography, useTheme } from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';
import { Dates } from '@esmalley/ts-utils';
import { TravelLeg } from './legs';

const PLOT_HEIGHT = 64;
const LABEL_HEIGHT = 16;
const BAR_WIDTH = 10;
const HIT_WIDTH = 24;

export type TravelStripTick = {
  days: number;
  label: string;
  /** How far the label slides back from its tick, so the end labels stay inside the plot. */
  shift: string;
};

export const getLegPlace = (location_id: string | null, locations: General.Locations) => HelperLocation.getPlaceName(location_id ? locations[location_id] : null);

export const getLegTooltip = (leg: TravelLeg, teams: General.Teams, locations: General.Locations): string => {
  const miles = leg.miles === null ? 'distance unknown' : `${HelperLocation.formatMiles(leg.miles)} from ${getLegPlace(leg.from_location_id, locations)}`;

  if (leg.is_return) {
    return `${Dates.format(leg.start_date, 'M j')} · Back home · ${miles}`;
  }

  const team = leg.opponent_team_id ? teams[leg.opponent_team_id] : null;
  const opponent = team ? new HelperTeam({ team }).getNameShort() : 'Unknown';

  return `${leg.is_current ? 'This game' : Dates.format(leg.start_date, 'M j')} · ${leg.at_home ? 'vs' : '@'} ${opponent} in ${getLegPlace(leg.location_id, locations)} · ${miles}`;
};

/**
 * Trips over a window of days, one bar per game at its date, height = miles from the previous
 * venue. The window runs from `domainFrom` days ago on the left to `domainTo` on the right, so a
 * negative `domainTo` reaches into the schedule still to come.
 */
const TravelStrip = (
  {
    label,
    color,
    legs,
    maxMiles,
    domainFrom,
    domainTo,
    ticks,
    isDashed,
    isLabeled,
    getTooltip,
    divider,
  }:
  {
    label: string;
    color: string;
    legs: TravelLeg[];
    maxMiles: number;
    domainFrom: number;
    domainTo: number;
    ticks: TravelStripTick[];
    isDashed: (leg: TravelLeg) => boolean;
    isLabeled: (leg: TravelLeg) => boolean;
    getTooltip: (leg: TravelLeg) => string;
    /** A day to mark with a vertical line, such as today. */
    divider?: number;
  },
) => {
  const theme = useTheme();
  const axisColor = theme.mode === 'light' ? theme.grey[400] : theme.grey[700];

  const getLeft = (days_before: number) => `${((domainFrom - days_before) / (domainFrom - domainTo)) * 100}%`;

  // short trips still need enough bar to read, the dashed ones most of all
  const getBarHeight = (leg: TravelLeg) => Math.max(((leg.miles || 0) / (maxMiles || 1)) * PLOT_HEIGHT, isDashed(leg) ? 14 : 6);

  const getMark = (leg: TravelLeg) => {
    if (leg.miles === null) {
      return <Typography type = 'caption' style = {{ color: theme.text.secondary, lineHeight: '12px' }}>?</Typography>;
    }

    if (leg.miles === 0) {
      return <div style = {{ width: 6, height: 6, borderRadius: '50%', backgroundColor: theme.text.secondary }} />;
    }

    if (isDashed(leg)) {
      return (
        <div style = {{
          position: 'relative',
          width: BAR_WIDTH + 2,
          height: getBarHeight(leg),
          borderRadius: '4px 4px 0px 0px',
          border: `2px dashed ${color}`,
          borderBottom: 'none',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}>
          <div style = {{ position: 'absolute', inset: 0, backgroundColor: color, opacity: 0.35 }} />
        </div>
      );
    }

    return (
      <div style = {{
        width: BAR_WIDTH,
        height: getBarHeight(leg),
        borderRadius: '4px 4px 0px 0px',
        backgroundColor: color,
      }} />
    );
  };

  const getLabel = (leg: TravelLeg) => {
    if (leg.miles === null || leg.miles === 0 || !isLabeled(leg)) {
      return null;
    }

    return (
      <Typography type = 'caption' style = {{
        position: 'absolute', bottom: getBarHeight(leg) + 2, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', color: theme.text.primary, lineHeight: '14px',
      }}>
        {HelperLocation.formatMiles(leg.miles)}
      </Typography>
    );
  };

  return (
    <>
      <div
        role = 'img'
        aria-label = {`${label}: ${legs.map(getTooltip).join('; ')}`}
        style = {{ position: 'relative', height: PLOT_HEIGHT + LABEL_HEIGHT, margin: `8px ${HIT_WIDTH / 2}px 0px ${HIT_WIDTH / 2}px`, borderBottom: `1px solid ${axisColor}` }}
      >
        {divider !== undefined ? (
          <div style = {{
            position: 'absolute', left: getLeft(divider), top: 0, bottom: 0, borderLeft: `1px dashed ${axisColor}`,
          }} />
        ) : ''}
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
        {ticks.map((tick) => (
          <Typography key = {tick.days} type = 'caption' style = {{
            position: 'absolute', left: getLeft(tick.days), transform: `translateX(${tick.shift})`, whiteSpace: 'nowrap', color: theme.text.secondary, lineHeight: '16px',
          }}>
            {tick.label}
          </Typography>
        ))}
      </div>
    </>
  );
};

export default TravelStrip;
