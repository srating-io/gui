'use server';

import { Client } from '@/components/generic/Game/Contents/Matchup/Info/Client';
import { useServerAPI } from '@/components/serverAPI';
import { Game } from '@srating-io/types';

const Server = async ({ game }: { game: Game.GameWithOddsAndTeams }) => {
  const travel: Game.getTravelResults | null = await useServerAPI({
    class: 'game',
    function: 'getTravel',
    arguments: { game_id: game.game_id },
    cache: 60 * 60,
  });

  // without trips the card still shows the venue; the comparisons drop out on their own
  const loaded = travel && !('error' in travel) ? travel : null;

  return (
    <>
      <Client
        game = {game}
        locations = {loaded ? loaded.locations : {}}
        travels = {loaded ? loaded.travels : []}
        teams = {{ ...(loaded ? loaded.teams : {}), ...game.teams }}
      />
    </>
  );
};

export default Server;
