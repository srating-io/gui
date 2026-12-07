'use client';

import React, { memo, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea,
} from 'recharts';
import ChartTooltip from '@/components/generic/Chart/ChartTooltip';
import { getChartPalette } from '@/components/generic/Chart/palette';
import HelperLocation from '@/components/helpers/Location';
import { Typography, useTheme } from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';
import RouteSwatch from './RouteSwatch';
import { formatDay, formatMiles } from './TravelLog';
import {
  dayNumber, dayString, TeamTravel, TravelLeg, TRAVEL_WINDOW_DAYS,
} from './travelData';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export type SeasonMilesSeries = {
  travel: TeamTravel;
  name: string;
  // already legible against the surface, see getLegibleColor
  color: string;
};

type Point = {
  day: number;
  [key: string]: number | string;
};

const formatAxisMiles = (miles: number) => (miles >= 1000 ? `${Math.round(miles / 100) / 10}k` : String(miles));

/**
 * One point per day, not one per trip. With points only on trip days the hover snaps across gaps
 * of a week or more, which is most of what made this chart feel choppy; a season is at most a few
 * hundred days, which recharts draws without effort.
 */
const buildChart = (series: SeasonMilesSeries[], currentDay: number, locations: General.Locations) => {
  const getPlace = (location_id: string | null) => {
    const location = location_id ? locations[location_id] : null;
    return HelperLocation.getCityState(location) || (location && location.name) || 'unknown venue';
  };

  const describeLeg = (leg: TravelLeg) => (leg.is_return ? `home from ${getPlace(leg.from_location_id)}` : `to ${getPlace(leg.location_id)}`);

  // each team's legs by the day they were traveled
  const legsByDay = series.map((s) => {
    const byDay = new Map<number, TravelLeg[]>();

    for (const leg of s.travel.legs) {
      if (leg.miles) {
        const day = currentDay - leg.days_before;
        byDay.set(day, [...(byDay.get(day) || []), leg]);
      }
    }

    return byDay;
  });

  const legDays = legsByDay.flatMap((byDay) => [...byDay.keys()]);

  if (!legDays.length) {
    return null;
  }

  const startDay = Math.min(...legDays, currentDay - TRAVEL_WINDOW_DAYS) - 1;
  const totals = series.map(() => 0);
  const points: Point[] = [];

  for (let day = startDay; day <= currentDay; day++) {
    const point: Point = { day };

    legsByDay.forEach((byDay, index) => {
      const legs = byDay.get(day);

      if (legs) {
        totals[index] += legs.reduce((sum, leg) => sum + (leg.miles || 0), 0);
        point[`trip_${index}`] = legs.map((leg) => `+${formatMiles(leg.miles || 0)} ${describeLeg(leg)}`).join(', ');
      }

      point[`team_${index}`] = totals[index];
    });

    points.push(point);
  }

  // month starts read better than evenly spaced days; a short span falls back to its two ends
  const monthTicks = points.map((p) => p.day).filter((day) => dayString(day).endsWith('-01'));
  const byMonth = monthTicks.length >= 2;

  return {
    points, totals, startDay, byMonth, ticks: byMonth ? monthTicks : [startDay, currentDay],
  };
};

/**
 * Each team's miles added up over the season, as a step at every trip, on one shared scale. Where
 * the strip charts below show what each trip was, this shows who has carried more travel and when
 * it piled up. The shaded band is the window those strips cover.
 */
const SeasonMiles = (
  {
    series,
    currentDate,
    locations,
  }:
  {
    series: SeasonMilesSeries[];
    currentDate: string;
    locations: General.Locations;
  },
) => {
  const theme = useTheme();
  const palette = getChartPalette(theme);

  const currentDay = dayNumber(currentDate);
  const chart = useMemo(() => buildChart(series, currentDay, locations), [series, currentDay, locations]);

  if (!chart) {
    return null;
  }

  const {
    points, totals, startDay, ticks, byMonth,
  } = chart;

  const formatTick = (day: number) => {
    const date = dayString(day);
    return byMonth ? MONTHS[Number(date.slice(5, 7)) - 1] : formatDay(date);
  };

  const tickStyle = { fill: theme.text.secondary, fontSize: 12 };

  return (
    <div>
      <div style = {{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px', marginTop: 4 }}>
        {series.map((s, index) => (
          <div key = {s.travel.team_id} style = {{ display: 'flex', alignItems: 'center' }}>
            <RouteSwatch color = {s.color} />
            <Typography type = 'body2' style = {{ color: theme.text.primary }}>
              {s.name} <span style = {{ fontWeight: 600 }}>{formatMiles(totals[index])}</span>
            </Typography>
          </div>
        ))}
      </div>
      <div
        role = 'img'
        aria-label = {`Season miles: ${series.map((s, index) => `${s.name} ${formatMiles(totals[index])}`).join(', ')}`}
        style = {{ height: 200, marginTop: 8 }}
      >
        <ResponsiveContainer width = '100%' height = '100%'>
          <LineChart data = {points} margin = {{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke = {palette.grid} vertical = {false} />
            <ReferenceArea
              x1 = {Math.max(currentDay - TRAVEL_WINDOW_DAYS, startDay)}
              x2 = {currentDay}
              fill = {theme.text.primary}
              fillOpacity = {0.06}
              ifOverflow = 'visible'
              label = {{ value: `Last ${TRAVEL_WINDOW_DAYS} days`, position: 'insideTop', fill: theme.text.secondary, fontSize: 11 }}
            />
            <XAxis
              dataKey = 'day'
              type = 'number'
              domain = {[startDay, currentDay]}
              ticks = {ticks}
              tickFormatter = {formatTick}
              tick = {tickStyle}
              tickLine = {false}
              axisLine = {{ stroke: palette.grid }}
            />
            <YAxis tickFormatter = {formatAxisMiles} tick = {tickStyle} tickLine = {false} axisLine = {false} width = {36} />
            <Tooltip
              // recharts tweens the box 400ms to each new spot by default, which reads as lag
              isAnimationActive = {false}
              cursor = {{ stroke: theme.text.secondary, strokeWidth: 1 }}
              content = {
                <ChartTooltip
                  formatLabel = {(row) => formatDay(dayString((row as Point).day))}
                  formatValue = {(entry, row) => {
                    const trip = (row as Point)[`trip_${String(entry.dataKey).split('_')[1]}`];
                    return `${formatMiles(entry.value)}${trip ? ` (${trip})` : ''}`;
                  }}
                />
              }
            />
            {series.map((s, index) => (
              <Line
                key = {s.travel.team_id}
                type = 'stepAfter'
                name = {s.name}
                dataKey = {`team_${index}`}
                stroke = {s.color}
                strokeWidth = {2}
                dot = {false}
                activeDot = {{ r: 4, stroke: palette.surface, strokeWidth: 2 }}
                isAnimationActive = {false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// the card re-renders for its map and chips; this chart only needs to when its data does
export default memo(SeasonMiles);
