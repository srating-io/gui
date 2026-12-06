import HelperLocation from '@/components/helpers/Location';
import { General } from '@srating-io/types';

export const TRAVEL_WINDOW_DAYS = 14;

/** One trip: from wherever the team last played (home before its first game) to a game's venue. */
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
};

export type TeamTravel = {
  team_id: string;
  home_location_id: string | null;
  from_home_miles: number | null;
  // null before a team's first game, when the current trip starts from home
  last_game_days_before: number | null;
  // the current game last
  legs: TravelLeg[];
};

const dayNumber = (date: string) => Math.floor(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10))) / 86400000);

const isPlayable = (game: General.Game) => game.status !== 'cancelled' && game.status !== 'postponed';

const sortGames = (a: General.Game, b: General.Game) => {
  if (a.start_date !== b.start_date) {
    return a.start_date < b.start_date ? -1 : 1;
  }
  return (a.start_timestamp || 0) - (b.start_timestamp || 0);
};

/**
 * The games a team's travel is drawn from: those inside the window plus the one just before it,
 * which is where the first trip in the window starts.
 */
export const getTravelGames = (team_id: string, current: General.Game, games: General.Game[]): General.Game[] => {
  const currentDay = dayNumber(current.start_date);

  const prior = games
    .filter((g) => (
      g.game_id !== current.game_id &&
      (g.home_team_id === team_id || g.away_team_id === team_id) &&
      isPlayable(g) &&
      sortGames(g, current) < 0
    ))
    .sort(sortGames);

  const firstInWindow = prior.findIndex((g) => currentDay - dayNumber(g.start_date) <= TRAVEL_WINDOW_DAYS);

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
  }:
  {
    team_id: string;
    current: General.Game;
    games: General.Game[];
    locations: General.Locations;
    team_id_x_home_location_id: {[team_id: string]: string};
  },
): TeamTravel => {
  const home_location_id = team_id_x_home_location_id[team_id] || null;
  const currentDay = dayNumber(current.start_date);
  const travelGames = getTravelGames(team_id, current, games);

  const getMiles = (from_location_id: string | null, to_location_id: string | null) => {
    if (from_location_id && from_location_id === to_location_id) {
      return 0;
    }
    return HelperLocation.getDistanceMiles(from_location_id ? locations[from_location_id] : null, to_location_id ? locations[to_location_id] : null);
  };

  const legs: TravelLeg[] = [];
  let from_location_id: string | null = home_location_id;

  for (let i = 0; i < travelGames.length; i++) {
    const game = travelGames[i];
    const location_id = getVenueID(game, team_id_x_home_location_id);
    // the game before the window only sets where the first trip starts
    const isAnchor = i === 0 && travelGames.length > 1 && currentDay - dayNumber(game.start_date) > TRAVEL_WINDOW_DAYS;

    if (!isAnchor) {
      legs.push({
        game_id: game.game_id,
        start_date: game.start_date,
        days_before: currentDay - dayNumber(game.start_date),
        opponent_team_id: (game.home_team_id === team_id ? game.away_team_id : game.home_team_id) || null,
        at_home: Boolean(location_id && location_id === home_location_id),
        location_id,
        from_location_id,
        miles: getMiles(from_location_id, location_id),
        is_current: game.game_id === current.game_id,
      });
    }

    from_location_id = location_id;
  }

  return {
    team_id,
    home_location_id,
    from_home_miles: getMiles(home_location_id, getVenueID(current, team_id_x_home_location_id)),
    last_game_days_before: travelGames.length > 1 ? currentDay - dayNumber(travelGames[travelGames.length - 2].start_date) : null,
    legs,
  };
};
