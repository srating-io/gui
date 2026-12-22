import HelperLocation from '@/components/helpers/Location';
import { General } from '@srating-io/types';
import {
  dayNumber, getWindowLegs, isUpcoming, TeamTravel, TravelLeg, UPCOMING_WINDOW_DAYS,
} from './legs';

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

/** Signed hours of clock change on one leg, positive heading east, null when either zone is unknown. */
export const getZoneChange = (leg: TravelLeg, locations: General.Locations): number | null => {
  const from = leg.from_location_id ? locations[leg.from_location_id] : null;
  const to = leg.location_id ? locations[leg.location_id] : null;

  return HelperLocation.getOffsetChangeHours(from, to, getLegDate(leg));
};

/** Hours of clock change on one leg, either direction. */
export const getZoneHours = (leg: TravelLeg, locations: General.Locations): number => Math.abs(getZoneChange(leg, locations) || 0);

/** The travel columns for one schedule row. */
export type ScheduleTravelRow = {
  /** Days since the previous game, null for the first. */
  rest_days: number | null;
  miles: number | null;
  from_location_id: string | null;
  zone_change: number | null;
  /** The trip starts at home after an inferred trip back from a road game. */
  went_home_first: boolean;
};

export const getScheduleTravelRows = (travel: TeamTravel, locations: General.Locations): {[game_id: string]: ScheduleTravelRow} => {
  const rows: {[game_id: string]: ScheduleTravelRow} = {};
  let previous: TravelLeg | null = null;
  let wentHome = false;

  for (const leg of travel.legs) {
    if (leg.is_return) {
      wentHome = true;
      continue;
    }

    rows[leg.game_id] = {
      rest_days: previous ? dayNumber(leg.start_date) - dayNumber(previous.start_date) : null,
      miles: leg.miles,
      from_location_id: leg.from_location_id,
      zone_change: getZoneChange(leg, locations),
      went_home_first: wentHome,
    };

    previous = leg;
    wentHome = false;
  }

  return rows;
};

/** What the next `days` of the schedule asks of a team, from team.getTravel's season legs. */
export type UpcomingStats = {
  games: number;
  away_games: number;
  /** Miles already traveled in the last 14 days, the load the team carries into what is next. */
  miles_last_14: number;
  miles: number;
  zone_changes: number;
  back_to_backs: number;
  shortest_rest: number | null;
  longest: TravelLeg | null;
  /** Games whose venue is not known yet, so their miles are missing from the totals. */
  unplaced: number;
};

export const getUpcomingStats = (travel: TeamTravel, locations: General.Locations, final_game_ids: Set<string>, days: number = UPCOMING_WINDOW_DAYS): UpcomingStats => {
  const rows = getScheduleTravelRows(travel, locations);
  const upcoming = travel.legs.filter((leg) => isUpcoming(leg, final_game_ids) && leg.days_before >= -days);
  const games = upcoming.filter((leg) => !leg.is_return);
  const rests = games.map((leg) => rows[leg.game_id].rest_days).filter((rest): rest is number => rest !== null);

  return {
    games: games.length,
    // a neutral game not placed yet is still away from home
    away_games: games.filter((leg) => !leg.at_home).length,
    miles_last_14: sumMiles(travel.legs.filter((leg) => !isUpcoming(leg, final_game_ids) && leg.days_before >= 0 && leg.days_before <= 14)),
    miles: sumMiles(upcoming),
    zone_changes: upcoming.filter((leg) => getZoneHours(leg, locations) > 0).length,
    back_to_backs: rests.filter((rest) => rest <= 1).length,
    shortest_rest: rests.length ? Math.min(...rests) : null,
    longest: upcoming.reduce<TravelLeg | null>((best, leg) => ((leg.miles || 0) > (best?.miles || 0) ? leg : best), null),
    unplaced: games.filter((leg) => leg.miles === null).length,
  };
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
