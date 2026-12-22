'use server';

import { Client } from '@/components/generic/Team/Contents/Staff/Client';
import { useServerAPI } from '@/components/serverAPI';
import { Team } from '@srating-io/types';

const Server = async ({ organization_id, division_id, team_id, season }) => {
  // lineups only change when the scraper finishes another game
  const revalidateSeconds = 60 * 60;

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

  return <Client organization_id = {organization_id} data = {data} />;
};

export default Server;
