'use server';

import { Client } from '@/components/generic/Game/Contents/Playbyplay/Client';
import Organization from '@/components/helpers/Organization';
import { useServerAPI } from '@/components/serverAPI';
import { Basketball, GameStint } from '@srating-io/types';

const Server = async ({ game }) => {
  // const tag = 'cbb.games.' + game.game_id;

  const { game_id, organization_id } = game;
  const revalidateSeconds = 30;

  // stints are only rebuilt for cbb, after the game is final
  const hasStints = organization_id === Organization.getCBBID() && game.status === 'final';

  const [play_by_plays, stint_data]: [Basketball.PlaybyPlays, GameStint.readGameResults | null] = await Promise.all([
    useServerAPI({
      class: 'play_by_play',
      function: 'readPlaybyPlay',
      arguments: {
        game_id,
      },
      cache: revalidateSeconds,
    }),
    hasStints ? useServerAPI({
      class: 'game_stint',
      function: 'readGame',
      arguments: {
        organization_id,
        game_id,
      },
      cache: revalidateSeconds,
    }) : null,
  ]);

  return (
    <>
      <Client game = {game} play_by_plays = {play_by_plays} stint_data = {stint_data} />
    </>
  );
};

export default Server;
