'use server';

import { Client } from '@/components/generic/Team/Contents/Stats/Client';
import { useServerAPI } from '@/components/serverAPI';
import { Basketball, Football, General } from '@srating-io/types';

const Server = async ({ organization_id, division_id, season, team_id, location_id }) => {
  const revalidateSeconds = 60 * 30; // 30 mins

  const teamStats: Basketball.StatisticRanking | Football.StatisticRanking = await useServerAPI({
    class: 'team',
    function: 'getStats',
    arguments: {
      organization_id,
      division_id,
      team_id,
      season,
    },
    cache: revalidateSeconds,
  });

  type RosterStats = {
    players: General.Players,
    player_statistic_rankings: Basketball.PlayerStatisticRankings | Football.PlayerStatisticRankings,
  }

  const rosterStats: RosterStats = await useServerAPI({
    class: 'team',
    function: 'getRosterStats',
    arguments: {
      organization_id,
      division_id,
      team_id,
      season,
    },
    cache: revalidateSeconds,
  });

  let player_ids: string[] = [];

  if (rosterStats && 'players' in rosterStats) {
    player_ids = Object.keys(rosterStats.players);
  }

  const player_team_seasons = await useServerAPI({
    class: 'player_team_season',
    function: 'read',
    arguments: {
      organization_id,
      player_id: player_ids,
    },
    cache: revalidateSeconds,
  });

  const location: General.Location | null = location_id ?
    await useServerAPI({
      class: 'location',
      function: 'get',
      arguments: {
        location_id,
      },
      cache: 60 * 60 * 24,
    }) :
    null;

  return (
    <>
      <Client
        organization_id = {organization_id}
        division_id = {division_id}
        season = {season}
        teamStats = {teamStats}
        rosterStats = {rosterStats}
        player_team_seasons = {player_team_seasons}
        location = {(location && location.location_id) ? location : null}
      />
    </>
  );
};

export default Server;
