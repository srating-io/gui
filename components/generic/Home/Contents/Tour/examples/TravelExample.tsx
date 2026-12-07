'use client';

import { useMemo } from 'react';
import { useTheme } from '@esmalley/react-material-ui';

import { getLegibleColor } from '@/components/generic/Game/Contents/Matchup/Info/RouteSwatch';
import SeasonMiles from '@/components/generic/Game/Contents/Matchup/Info/SeasonMiles';
import TravelCompare from '@/components/generic/Game/Contents/Matchup/Info/TravelCompare';
import { getTravelStats } from '@/components/generic/Game/Contents/Matchup/Info/travelStats';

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

export const TravelCompareExample = () => {
  const { away, home } = useSides();

  return (
    <TravelCompare
      away = {{ name: away.name, color: away.color, stats: awayStats }}
      home = {{ name: home.name, color: home.color, stats: homeStats }}
    />
  );
};
