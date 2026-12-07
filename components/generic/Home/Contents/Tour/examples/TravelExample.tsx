'use client';

import { useMemo } from 'react';
import { useTheme } from '@esmalley/react-material-ui';

import { getLegibleColor } from '@/components/generic/Travel/TeamSwatch';
import SeasonMiles from '@/components/generic/Travel/SeasonMiles';
import HeadToHead from '@/components/generic/Travel/HeadToHead';
import { getTravelStats } from '@/components/generic/Travel/stats';

import {
  TRAVEL_GAME_DATE, travelAway, travelAwayTravel, travelHome, travelHomeTravel, travelLocations,
} from '../data/travel';

// the snapshot never changes, so its stats are worked out once rather than on every render
const awayStats = getTravelStats(travelAwayTravel, travelLocations);
const homeStats = getTravelStats(travelHomeTravel, travelLocations);

/**
 * The game page's travel charts, drawn from one real game. Team colors rather than palette slots,
 * the same as the live page: the slots on this section belong to its featured team.
 */
const useSides = () => {
  const theme = useTheme();
  const surface = theme.background.main;
  const dark = theme.mode === 'dark';

  // stable until the theme changes, so the memoized season chart is not redrawn for nothing
  return useMemo(() => ({
    away: { name: travelAway.name, color: getLegibleColor(travelAway.color, surface, dark), travel: travelAwayTravel },
    home: { name: travelHome.name, color: getLegibleColor(travelHome.color, surface, dark), travel: travelHomeTravel },
  }), [surface, dark]);
};

export const TravelSeasonExample = () => {
  const { away, home } = useSides();
  const series = useMemo(() => [away, home], [away, home]);

  return <SeasonMiles series = {series} currentDate = {TRAVEL_GAME_DATE} locations = {travelLocations} />;
};

export const HeadToHeadExample = () => {
  const { away, home } = useSides();

  return (
    <HeadToHead
      away = {{ name: away.name, color: away.color, stats: awayStats }}
      home = {{ name: home.name, color: home.color, stats: homeStats }}
    />
  );
};
