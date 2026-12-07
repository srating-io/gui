import HelperLocation from '@/components/helpers/Location';
import { General } from '@srating-io/types';

export const TRAVEL_WINDOW_DAYS = 14;

// a team with more days than this between a road game and its next one went home in between
const DAYS_TO_GO_HOME = 3;

/**
 * One trip into a game's venue: from the previous game's venue when the games were close together,
 * otherwise from home. `is_return` is the inferred flight home in between, which has no game.
 */
export type TravelLeg = {
  game_id: string;
  start_date: string;
  days_before: number;
  opponent_team_id: string | null;
  at_home: boolean;
  location_id: string | null;
  from_location_id: string | null;
  miles: number | null;
  is_current: boolean;
  is_return: boolean;
};

export type TeamTravel = {
  team_id: string;
  home_location_id: string | null;
  // days since the team last played, null before its first game
  rest_days: number | null;
  // the current game last
  legs: TravelLeg[];
};

export const dayNumber = (date: string) => Math.floor(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10))) / 86400000);

export const dayString = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10);

const isPlayable = (game: General.Game) => game.status !== 'cancelled' && game.status !== 'postponed';

const sortGames = (a: General.Game, b: General.Game) => {
  if (a.start_date !== b.start_date) {
    return a.start_date < b.start_date ? -1 : 1;
  }
  return (a.start_timestamp || 0) - (b.start_timestamp || 0);
};

/**
 * The games a team's travel is drawn from: those inside the window plus the one just before it,
 * which is where the first trip in the window starts. An Infinity window is the whole season.
 */
export const getTravelGames = (team_id: string, current: General.Game, games: General.Game[], window_days: number = TRAVEL_WINDOW_DAYS): General.Game[] => {
  const currentDay = dayNumber(current.start_date);

  const prior = games
    .filter((g) => (
      g.game_id !== current.game_id &&
      (g.home_team_id === team_id || g.away_team_id === team_id) &&
      isPlayable(g) &&
      sortGames(g, current) < 0
    ))
    .sort(sortGames);

  const firstInWindow = prior.findIndex((g) => currentDay - dayNumber(g.start_date) <= window_days);

  if (firstInWindow === -1) {
    return [...prior.slice(-1), current];
  }

  return [...prior.slice(Math.max(firstInWindow - 1, 0)), current];
};

/**
 * Where a game was played. An older game may predate its location_id, but a home game is still at
 * the home team's venue when we know it.
 */
export const getVenueID = (game: General.Game, team_id_x_home_location_id: {[team_id: string]: string}): string | null => {
  if (game.location_id) {
    return game.location_id;
  }

  if (!game.neutral_site && game.home_team_id && game.home_team_id in team_id_x_home_location_id) {
    return team_id_x_home_location_id[game.home_team_id];
  }

  return null;
};

export const buildTeamTravel = (
  {
    team_id,
    current,
    games,
    locations,
    team_id_x_home_location_id,
    window_days = TRAVEL_WINDOW_DAYS,
  }:
  {
    team_id: string;
    current: General.Game;
    games: General.Game[];
    locations: General.Locations;
    team_id_x_home_location_id: {[team_id: string]: string};
    window_days?: number;
  },
): TeamTravel => {
  const home_location_id = team_id_x_home_location_id[team_id] || null;
  const currentDay = dayNumber(current.start_date);
  const travelGames = getTravelGames(team_id, current, games, window_days);

  const getMiles = (from_location_id: string | null, to_location_id: string | null) => {
    if (from_location_id && from_location_id === to_location_id) {
      return 0;
    }
    return HelperLocation.getDistanceMiles(from_location_id ? locations[from_location_id] : null, to_location_id ? locations[to_location_id] : null);
  };

  const legs: TravelLeg[] = [];
  let from_location_id: string | null = home_location_id;
  let previousDay: number | null = null;
  let previousGameID: string | null = null;

  for (let i = 0; i < travelGames.length; i++) {
    const game = travelGames[i];
    const day = dayNumber(game.start_date);
    const location_id = getVenueID(game, team_id_x_home_location_id);
    // the game before the window only sets where the first trip starts
    const isAnchor = i === 0 && travelGames.length > 1 && currentDay - day > window_days;

    if (previousDay !== null && day - previousDay > DAYS_TO_GO_HOME && home_location_id && from_location_id !== home_location_id) {
      // drawn the day after the road game, when the flight home would have been
      if (from_location_id && currentDay - (previousDay + 1) <= window_days) {
        legs.push({
          game_id: `${previousGameID}-return`,
          start_date: dayString(previousDay + 1),
          days_before: currentDay - (previousDay + 1),
          opponent_team_id: null,
          at_home: true,
          location_id: home_location_id,
          from_location_id,
          miles: getMiles(from_location_id, home_location_id),
          is_current: false,
          is_return: true,
        });
      }

      from_location_id = home_location_id;
    }

    if (!isAnchor) {
      legs.push({
        game_id: game.game_id,
        start_date: game.start_date,
        days_before: currentDay - day,
        opponent_team_id: (game.home_team_id === team_id ? game.away_team_id : game.home_team_id) || null,
        at_home: Boolean(location_id && location_id === home_location_id),
        location_id,
        from_location_id,
        miles: getMiles(from_location_id, location_id),
        is_current: game.game_id === current.game_id,
        is_return: false,
      });
    }

    from_location_id = location_id;
    previousDay = day;
    previousGameID = game.game_id;
  }

  return {
    team_id,
    home_location_id,
    rest_days: travelGames.length > 1 ? currentDay - dayNumber(travelGames[travelGames.length - 2].start_date) : null,
    legs,
  };
};

/** The legs inside the last `days`, the current trip included. */
export const getWindowLegs = (legs: TravelLeg[], days: number = TRAVEL_WINDOW_DAYS): TravelLeg[] => legs.filter((leg) => leg.days_before <= days);
