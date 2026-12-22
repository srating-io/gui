'use server';

import { Client } from '@/components/generic/Game/Contents/Matchup/Scouting/Client';
import { useServerAPI } from '@/components/serverAPI';
import { Game, Team } from '@srating-io/types';

const Server = async ({ game }: { game: Game.GameWithOddsAndTeams }) => {
  const report: Team.getScoutingReportResults | null = await useServerAPI({
    class: 'team',
    function: 'getScoutingReport',
    arguments: {
      organization_id: game.organization_id,
      division_id: game.division_id,
      season: game.season,
      team_ids: [game.away_team_id, game.home_team_id],
    },
    cache: 60 * 60,
  });

  return <Client game = {game} report = {report && 'scouts' in report ? report : null} />;
};

export default Server;
