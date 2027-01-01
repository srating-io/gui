'use client';

import HelperTeam from '@/components/helpers/Team';

import PreviousMatchupTile from '@/components/generic/Game/Contents/PreviousMatchups/Tile';
import { useAppSelector } from '@/redux/hooks';
import { Paper, Typography } from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';

/**
 * The main wrapper div for all the contents
 */
const Contents = ({ children }): React.JSX.Element => {
  return (
    <div style = {{ padding: '0px 10px' }}>
      {children}
    </div>
  );
};


const Client = ({ games }: {games: General.Games }) => {
  const home_team_id = useAppSelector((state) => state.compareReducer.home_team_id);
  const away_team_id = useAppSelector((state) => state.compareReducer.away_team_id);
  const teams = useAppSelector((state) => state.compareReducer.teams);

  const previousMatchupContainers: React.JSX.Element[] = [];
  const summaryPRContainers: React.JSX.Element[] = [];

  if (games && !Object.keys(games).length) {
    previousMatchupContainers.push(<Paper key = {1} elevation = {3} style = {{ padding: 10 }}><Typography type = 'body1'>Could not find any previous games :(</Typography></Paper>);
  } else if (games) {
    const sorted_matchups: General.Game[] = Object.values(games).sort((a, b) => {
      return a.start_date > b.start_date ? -1 : 1;
    });

    const homeName = (home_team_id && new HelperTeam({ team: teams[home_team_id] }).getName()) || 'Unknown';
    const awayName = (away_team_id && new HelperTeam({ team: teams[away_team_id] }).getName()) || 'Unknown';

    /** Who has the better of the latest `count` meetings, and by how much when they win. */
    const addSummary = (count: number) => {
      const side = {
        home: { name: homeName, wins: 0, points: 0 },
        away: { name: awayName, wins: 0, points: 0 },
      };

      for (const game of sorted_matchups.slice(0, count)) {
        const margin = (game.home_score || 0) - (game.away_score || 0);

        if (margin) {
          const winner = side[(margin > 0 ? game.home_team_id : game.away_team_id) === home_team_id ? 'home' : 'away'];
          winner.wins++;
          winner.points += Math.abs(margin);
        }
      }

      const leader = side.home.wins >= side.away.wins ? side.home : side.away;

      // neither has won one, so there is no average to take
      if (!leader.wins) {
        return;
      }

      summaryPRContainers.push(
        <Typography key = {count} type = 'body2'>{leader.name} has won {leader.wins} of last {count} by an average of {(leader.points / leader.wins).toFixed(2)} pts.</Typography>,
      );
    };

    if (sorted_matchups.length > 5) {
      addSummary(3);
    }

    if (sorted_matchups.length > 10) {
      addSummary(10);
    }

    addSummary(sorted_matchups.length);

    for (const game of sorted_matchups) {
      previousMatchupContainers.push(<PreviousMatchupTile key = {game.game_id} game = {game} />);
    }
  }


  return (
    <Contents>
      {summaryPRContainers}
      {
        games !== null ?
        <div style = {{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
          {previousMatchupContainers}
        </div>
          : ''
      }
    </Contents>
  );
};

export { Client };
