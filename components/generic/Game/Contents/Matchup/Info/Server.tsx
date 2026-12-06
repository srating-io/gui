'use server';

import { Client } from '@/components/generic/Game/Contents/Matchup/Info/Client';
import { useServerAPI } from '@/components/serverAPI';
import { Game, General } from '@srating-io/types';

const Server = async ({ game }: { game: Game.GameWithOddsAndTeams }) => {
  const {
    organization_id, season, away_team_id, home_team_id,
  } = game;
  const revalidateSeconds = 60 * 60 * 12;

  const team_season_conferences: General.TeamSeasonConferences = await useServerAPI({
    class: 'team_season_conference',
    function: 'read',
    arguments: {
      organization_id,
      season,
      team_id: [away_team_id, home_team_id],
    },
    cache: revalidateSeconds,
  });

  const team_id_x_location_id: {[team_id: string]: string} = {};

  for (const team_season_conference_id in team_season_conferences) {
    const row = team_season_conferences[team_season_conference_id];

    if (row.location_id) {
      team_id_x_location_id[row.team_id] = row.location_id;
    }
  }

  const location_ids = [...new Set([game.location_id, ...Object.values(team_id_x_location_id)].filter(Boolean))];

  // an empty array reads as `location_id is null`, which would return every unplaced row
  const locations: General.Locations = location_ids.length ?
    await useServerAPI({
      class: 'location',
      function: 'read',
      arguments: {
        location_id: location_ids,
      },
      cache: revalidateSeconds,
    }) :
    {};

  return (
    <>
      <Client game = {game} locations = {locations || {}} team_id_x_location_id = {team_id_x_location_id} />
    </>
  );
};

export default Server;
