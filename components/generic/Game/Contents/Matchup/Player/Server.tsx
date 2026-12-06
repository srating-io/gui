'use server';

import { Client } from '@/components/generic/Game/Contents/Matchup/Player/Client';
import { useServerAPI } from '@/components/serverAPI';
import { Game } from '@srating-io/types';

const Server = async ({ game }: { game: Game.GameWithOddsAndTeams }) => {
  const {
    organization_id, division_id, season, away_team_id, home_team_id,
  } = game;
  const revalidateSeconds = 3600; // 60 * 60; // 1 hour

  const { player_statistic_rankings, players } = await useServerAPI({
    class: 'team',
    function: 'getRosterStats',
    arguments: {
      organization_id,
      division_id,
      team_id: [away_team_id, home_team_id],
      season,
    },
    cache: revalidateSeconds,
  });

  const player_team_seasons = await useServerAPI({
    class: 'player_team_season',
    function: 'read',
    arguments: {
      organization_id,
      division_id,
      season,
      player_id: Object.keys(players),
    },
    cache: 60 * 60 * 12,
  });

  return (
    <>
      <Client game = {game} player_statistic_rankings = {player_statistic_rankings} players = {players} player_team_seasons = {player_team_seasons} />
    </>
  );
};

export default Server;
