'use server';

import { Client } from '@/components/generic/Game/Contents/Matchup/Info/Client';
import loadTravel from '@/components/generic/Travel/loadTravel';
import { Game } from '@srating-io/types';

const Server = async ({ game }: { game: Game.GameWithOddsAndTeams }) => {
  const { travels, locations, teams } = await loadTravel(game);

  return (
    <>
      <Client game = {game} locations = {locations} travels = {travels} teams = {teams} />
    </>
  );
};

export default Server;
