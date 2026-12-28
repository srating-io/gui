'use server';

import { Client } from '@/components/generic/Team/Contents/Staff/Client';
import CBB from '@/components/helpers/CBB';
import { useServerAPI } from '@/components/serverAPI';
import { Team } from '@srating-io/types';

const Server = async ({ organization_id, division_id, team_id, season }) => {
  // lineups only change when the scraper finishes another game
  const revalidateSeconds = 60 * 60;

  // the plan is always for the season after the current one
  const plannerRequest: Promise<Team.getPlannerResults | null> | null = +season === CBB.getCurrentSeason() ? useServerAPI({
    class: 'team',
    function: 'getPlanner',
    arguments: {
      organization_id,
      division_id,
      team_id,
      season,
    },
    cache: 60 * 60 * 6,
  }) : null;

  const data: Team.getLineupsResults = await useServerAPI({
    class: 'team',
    function: 'getLineups',
    arguments: {
      organization_id,
      division_id,
      team_id,
      season,
    },
    cache: revalidateSeconds,
  });

  const planner = await plannerRequest;

  return <Client organization_id = {organization_id} division_id = {division_id} team_id = {team_id} season = {season} data = {data} planner = {planner} />;
};

export default Server;
