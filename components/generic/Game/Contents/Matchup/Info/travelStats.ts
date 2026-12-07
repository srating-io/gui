import HelperLocation from '@/components/helpers/Location';
import { General } from '@srating-io/types';
import { getWindowLegs, TeamTravel, TravelLeg } from './travelData';

/**
 * What one team's travel adds up to coming into a game. Mileage windows include the trip to this
 * game, since that is the load the team carries into it; the game counts do not, since both teams
 * play it.
 */
export type TravelStats = {
  team_id: string;
  miles_7: number;
  miles_14: number;
  miles_season: number;
  games_14: number;
  zone_hours_14: number;
  road_games: number;
  rest_days: number | null;
};

const sumMiles = (legs: TravelLeg[]) => legs.reduce((sum, leg) => sum + (leg.miles || 0), 0);

// the leg's own date, at noon UTC so it never lands on the wrong side of a DST switch's day
const getLegDate = (leg: TravelLeg) => new Date(`${leg.start_date}T12:00:00Z`);

/** Hours of clock change on one leg, either direction. */
export const getZoneHours = (leg: TravelLeg, locations: General.Locations): number => {
  const fromZone = HelperLocation.getTimeZone(leg.from_location_id ? locations[leg.from_location_id] : null);
  const toZone = HelperLocation.getTimeZone(leg.location_id ? locations[leg.location_id] : null);

  if (!fromZone || !toZone || fromZone === toZone) {
    return 0;
  }

  const date = getLegDate(leg);
  const fromOffset = HelperLocation.getUtcOffsetMinutes(fromZone, date);
  const toOffset = HelperLocation.getUtcOffsetMinutes(toZone, date);

  if (fromOffset === null || toOffset === null) {
    return 0;
  }

  return Math.abs(toOffset - fromOffset) / 60;
};

export const getTravelStats = (travel: TeamTravel, locations: General.Locations): TravelStats => {
  const legs_14 = getWindowLegs(travel.legs, 14);

  return {
    team_id: travel.team_id,
    miles_7: sumMiles(getWindowLegs(travel.legs, 7)),
    miles_14: sumMiles(legs_14),
    miles_season: sumMiles(travel.legs),
    games_14: legs_14.filter((leg) => !leg.is_return && !leg.is_current).length,
    zone_hours_14: legs_14.reduce((sum, leg) => sum + getZoneHours(leg, locations), 0),
    // an unplaced game is not counted either way
    road_games: travel.legs.filter((leg) => !leg.is_return && leg.location_id && !leg.at_home).length,
    rest_days: travel.rest_days,
  };
};
