'use client';

import { Client as ComparePlayerClient } from '@/components/generic/Compare/Contents/Player/Client';
import { getNavHeaderHeight, getSubNavHeaderHeight } from '@/components/generic/Game/NavBar';
import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import Organization from '@/components/helpers/Organization';
import { useAppSelector } from '@/redux/hooks';
import { LinearProgress, useTheme } from '@esmalley/react-material-ui';
import { Basketball, Football, Game, General } from '@srating-io/types';


const ClientSkeleton = () => {
  const theme = useTheme();
  const paddingTop = getNavHeaderHeight() + getSubNavHeaderHeight();

  const heightToRemove = paddingTop + footerNavigationHeight + headerBarHeight + 160;
  return (
    <div style = {{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      height: `calc(100vh - ${heightToRemove}px)`,
    }}>
      <LinearProgress color = {theme.secondary.main} containerStyle={{ width: '50%' }} />
    </div>
  );
};

const Client = (
  {
    game,
    player_statistic_rankings,
    players,
    player_team_seasons,
  }:
  {
    game: Game.GameWithOddsAndTeams;
    player_statistic_rankings: Basketball.PlayerStatisticRankings | Football.PlayerStatisticRankings;
    players: General.Players;
    player_team_seasons: General.PlayerTeamSeasons;
  },
) => {
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const path = Organization.getPath({ organizations, organization_id: game.organization_id });

  return (
    <ComparePlayerClient
      player_statistic_rankings = {player_statistic_rankings}
      players = {players}
      player_team_seasons = {player_team_seasons}
      teams = {game.teams}
      hideLowerBench = {true}
      topPlayersOnly = {false}
      sessionStorageKey = {`${path}.GAME.PLAYER`}
    />
  );
};

export { Client, ClientSkeleton };
