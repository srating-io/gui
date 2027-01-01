'use server';

import { Client } from '@/components/generic/Compare/Contents/Player/Client';
import HeadToHead from '@/components/generic/Compare/Contents/Player/HeadToHead';
import { useServerAPI } from '@/components/serverAPI';

const Server = async ({ organization_id, division_id, home_team_id, away_team_id, season }) => {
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
      <HeadToHead player_statistic_rankings = {player_statistic_rankings} players = {players} />
      <Client player_statistic_rankings = {player_statistic_rankings} players = {players} player_team_seasons = {player_team_seasons} />
    </>
  );
};

export default Server;
