import { Game } from '@srating-io/types';

/**
 * The trips come from the api (game.getTravel, which builds them with buildTeamTravel in sports-api's game class);
 * this file only holds what the card needs to read them.
 */
export type TravelLeg = Game.TravelLeg;
export type TeamTravel = Game.TeamTravel;

export const TRAVEL_WINDOW_DAYS = 14;

// a YYYY-MM-DD date as a whole day number, read without a time zone so it never slips a day
export const dayNumber = (date: string) => Math.floor(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10))) / 86400000);

export const dayString = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10);

/** The legs inside the last `days`, the current trip included. */
export const getWindowLegs = (legs: TravelLeg[], days: number = TRAVEL_WINDOW_DAYS): TravelLeg[] => legs.filter((leg) => leg.days_before <= days);

/** How far ahead the schedule's upcoming travel looks, and how much of the past it keeps for context. */
export const UPCOMING_WINDOW_DAYS = 21;
export const UPCOMING_LOOKBACK_DAYS = 14;

/**
 * A trip still to make, from team.getTravel's season legs, whose days_before counts back from
 * today. A game today is still to come until it is final.
 */
export const isUpcoming = (leg: TravelLeg, final_game_ids: Set<string>): boolean => {
  if (leg.days_before === 0) {
    return !leg.is_return && !final_game_ids.has(leg.game_id);
  }
  return leg.days_before < 0;
};

/** The legs from `lookback` days ago through `ahead` days from now. */
export const getUpcomingWindowLegs = (legs: TravelLeg[], lookback: number = UPCOMING_LOOKBACK_DAYS, ahead: number = UPCOMING_WINDOW_DAYS): TravelLeg[] => {
  return legs.filter((leg) => leg.days_before <= lookback && leg.days_before >= -ahead);
};
