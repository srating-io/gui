'use server';

import { Client } from '@/components/generic/Game/Contents/Matchup/Scouting/Client';
import { useServerAPI } from '@/components/serverAPI';
import { Game, Team } from '@srating-io/types';

const Server = async ({ game }: { game: Game.GameWithOddsAndTeams }) => {
  const [report, travel]: [Team.getScoutingReportResults | null, Game.getTravelResults | null] = await Promise.all([
    useServerAPI({
      class: 'team',
      function: 'getScoutingReport',
      arguments: {
        organization_id: game.organization_id,
        division_id: game.division_id,
        season: game.season,
        team_ids: [game.away_team_id, game.home_team_id],
      },
      cache: 60 * 60,
    }),
    useServerAPI({
      class: 'game',
      function: 'getTravel',
      arguments: { game_id: game.game_id },
      cache: 60 * 60,
    }),
  ]);

  return (
    <Client
      game = {game}
      report = {report && 'scouts' in report ? report : null}
      travel = {travel && 'travels' in travel ? travel : null}
    />
  );
};

export default Server;
