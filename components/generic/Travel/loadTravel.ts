import { useServerAPI } from '@/components/serverAPI';
import { Game, General } from '@srating-io/types';
import {
  buildTeamTravel, getTravelGames, getVenueID, getWindowLegs, TeamTravel,
} from './legs';

export type LoadedTravel = {
  travels: TeamTravel[];
  // only the venues the card draws
  locations: General.Locations;
  // both teams, plus the opponents the recent travel strips name
  teams: General.Teams;
};

/**
 * Everything the travel card needs for one game: both teams' season of trips, the venues on them,
 * and the opponents' names. Server side only; it is a plain module rather than a server action, so
 * nothing here is reachable from the browser.
 */
const loadTravel = async (game: Game.GameWithOddsAndTeams): Promise<LoadedTravel> => {
  const {
    organization_id, season, away_team_id, home_team_id,
  } = game;
  const revalidateSeconds = 60 * 60;
  const team_ids = [away_team_id, home_team_id];

  // read has no OR, so a team's home games and road games are two reads
  const [team_season_conferences, homeGames, awayGames]: [General.TeamSeasonConferences, General.Games, General.Games] = await Promise.all([
    useServerAPI({
      class: 'team_season_conference',
      function: 'read',
      arguments: { organization_id, season, team_id: team_ids },
      cache: revalidateSeconds,
    }),
    useServerAPI({
      class: 'game',
      function: 'read',
      arguments: { organization_id, season, home_team_id: team_ids },
      cache: revalidateSeconds,
    }),
    useServerAPI({
      class: 'game',
      function: 'read',
      arguments: { organization_id, season, away_team_id: team_ids },
      cache: revalidateSeconds,
    }),
  ]);

  const team_id_x_home_location_id: {[team_id: string]: string} = {};

  for (const team_season_conference_id in team_season_conferences) {
    const row = team_season_conferences[team_season_conference_id];

    if (row.location_id) {
      team_id_x_home_location_id[row.team_id] = row.location_id;
    }
  }

  const games = Object.values({ ...(homeGames || {}), ...(awayGames || {}) });
  const travelGames = team_ids.flatMap((team_id) => getTravelGames(team_id, game, games));

  const location_ids = [...new Set([
    ...Object.values(team_id_x_home_location_id),
    ...travelGames.map((g) => getVenueID(g, team_id_x_home_location_id)),
  ].filter(Boolean))];

  // an empty array reads as `location_id is null`, which would return every unplaced row
  const locations: General.Locations = location_ids.length ?
    await useServerAPI({
      class: 'location',
      function: 'read',
      arguments: { location_id: location_ids },
      cache: revalidateSeconds,
    }) :
    {};

  const travels = team_ids.map((team_id) => buildTeamTravel({
    team_id,
    current: game,
    games,
    locations: locations || {},
    team_id_x_home_location_id,
  }));

  // only the strips name opponents, so only their window needs the team rows
  const opponent_ids = [...new Set(travels.flatMap((t) => getWindowLegs(t.legs).map((leg) => leg.opponent_team_id)).filter((id) => id && !(id in game.teams)))];

  const opponents: General.Teams = opponent_ids.length ?
    await useServerAPI({
      class: 'team',
      function: 'read',
      arguments: { team_id: opponent_ids },
      cache: 60 * 60 * 24,
    }) :
    {};

  // only the venues the page draws, not every one the reads touched
  const shownLocationIDs = new Set([
    game.location_id,
    ...travels.flatMap((t) => [t.home_location_id, ...t.legs.flatMap((leg) => [leg.location_id, leg.from_location_id])]),
  ].filter((id): id is string => Boolean(id)));

  const shownLocations: General.Locations = {};
  for (const location_id of shownLocationIDs) {
    if (locations && location_id in locations) {
      shownLocations[location_id] = locations[location_id];
    }
  }

  return {
    travels,
    locations: shownLocations,
    teams: { ...(opponents || {}), ...game.teams },
  };
};

export default loadTravel;
