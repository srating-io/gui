'use server';

import { Client } from '@/components/generic/Game/Contents/Matchup/Scouting/Client';
import { useServerAPI } from '@/components/serverAPI';
import { Team } from '@srating-io/types';

const Server = async (
  { organization_id, division_id, home_team_id, away_team_id, season, teams }:
  {
    organization_id: string;
    division_id: string;
    home_team_id: string;
    away_team_id: string;
    season: number;
    teams: {[team_id: string]: Team.loadTeamResults};
  },
) => {
  const report: Team.getScoutingReportResults | null = await useServerAPI({
    class: 'team',
    function: 'getScoutingReport',
    arguments: {
      organization_id,
      division_id,
      season,
      team_ids: [away_team_id, home_team_id],
    },
    cache: 60 * 60,
  });

  return (
    <Client
      game = {{ organization_id, away_team_id, home_team_id, teams }}
      report = {report && 'scouts' in report ? report : null}
      unavailableText = 'The scouting report is not available for these teams this season.'
    />
  );
};

export default Server;
