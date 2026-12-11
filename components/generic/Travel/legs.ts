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
