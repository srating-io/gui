'use client';

import { useTheme } from '@esmalley/react-material-ui';

import { getLegibleColor } from '@/components/generic/Game/Contents/Matchup/Info/RouteSwatch';
import SeasonMiles from '@/components/generic/Game/Contents/Matchup/Info/SeasonMiles';
import TravelCompare from '@/components/generic/Game/Contents/Matchup/Info/TravelCompare';
import { getTravelStats } from '@/components/generic/Game/Contents/Matchup/Info/travelStats';

import {
  TRAVEL_GAME_DATE, travelAway, travelAwayTravel, travelHome, travelHomeTravel, travelLocations,
} from '../data/travel';

/**
 * The game page's travel charts, drawn from one real game. Team colors rather than palette slots,
 * the same as the live page: the slots on this section belong to its featured team.
 */
const useSides = () => {
  const theme = useTheme();
  const dark = theme.mode === 'dark';

  return {
    away: { name: travelAway.name, color: getLegibleColor(travelAway.color, theme.background.main, dark), travel: travelAwayTravel },
    home: { name: travelHome.name, color: getLegibleColor(travelHome.color, theme.background.main, dark), travel: travelHomeTravel },
  };
};

export const TravelSeasonExample = () => {
  const { away, home } = useSides();

  return (
    <SeasonMiles
      series = {[away, home]}
      currentDate = {TRAVEL_GAME_DATE}
      locations = {travelLocations}
    />
  );
};

export const TravelCompareExample = () => {
  const { away, home } = useSides();

  return (
    <TravelCompare
      away = {{ name: away.name, color: away.color, stats: getTravelStats(away.travel, travelLocations) }}
      home = {{ name: home.name, color: home.color, stats: getTravelStats(home.travel, travelLocations) }}
    />
  );
};
