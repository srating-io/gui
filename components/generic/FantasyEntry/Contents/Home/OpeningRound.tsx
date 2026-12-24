'use client';

import Team from '@/components/helpers/Team';
import Url from '@/components/helpers/Url';
import Game from '@/components/helpers/Game';
import FantasyGroup from '@/components/helpers/FantasyGroup';
import Organization from '@/components/helpers/Organization';
import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import { Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';

type PlayIn = {
  bracket_teams: General.BracketTeam[];
  game: General.Game | null;
};

/**
 * Two teams on one seed line in a region is a play-in. Read off the field itself, so a 68 team
 * season has 4 of them and a 76 team one has 12, with nothing here knowing which it is.
 */
const getPlayIns = (bracket_teams: General.BracketTeams, games: General.Games): PlayIn[] => {
  const line_x_bracket_teams: Record<string, General.BracketTeam[]> = {};

  for (const bracket_team_id in bracket_teams) {
    const row = bracket_teams[bracket_team_id];
    const line = `${row.region}_${row.seed}`;

    if (!(line in line_x_bracket_teams)) {
      line_x_bracket_teams[line] = [];
    }

    line_x_bracket_teams[line].push(row);
  }

  const all_games = Object.values(games);

  return Object.values(line_x_bracket_teams)
    .filter((rows) => rows.length === 2)
    .map((rows) => {
      const team_ids = rows.map((row) => row.team_id);

      return {
        bracket_teams: rows,
        game: all_games.find((game) => team_ids.includes(game.home_team_id) && team_ids.includes(game.away_team_id)) || null,
      };
    })
    .sort((a, b) => (
      (a.game?.start_timestamp || 0) - (b.game?.start_timestamp || 0) ||
      b.bracket_teams[0].seed - a.bracket_teams[0].seed ||
      a.bracket_teams[0].region.localeCompare(b.bracket_teams[0].region)
    ));
};

const PlayInCard = ({ playIn }: { playIn: PlayIn; }) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const teams = useAppSelector((state) => state.fantasyEntryReducer.teams);
  const fantasy_group = useAppSelector((state) => state.fantasyEntryReducer.fantasy_group);
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);

  const { bracket_teams, game } = playIn;
  const { region, seed, predicted } = bracket_teams[0];
  const gameHelper = game ? new Game({ game }) : null;

  let when = 'TBD';
  if (gameHelper) {
    when = gameHelper.isFinal() ? `Final ${gameHelper.getStartDate('n/j')}` : `${gameHelper.getNetwork() || ''} ${gameHelper.getStartDate('n/j g:i a')}`;
  } else if (predicted) {
    when = 'Projected';
  }

  const getTeamRow = (bracket_team: General.BracketTeam) => {
    const side = game && game.home_team_id === bracket_team.team_id ? 'home' : 'away';
    const otherSide = side === 'home' ? 'away' : 'home';
    const lost = !!gameHelper && gameHelper.won(otherSide);
    const won = !!gameHelper && gameHelper.won(side);
    const team = teams[bracket_team.team_id];

    const style: React.CSSProperties = {
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      fontWeight: won ? 'bold' : undefined,
      color: lost ? theme.text.secondary : undefined,
    };

    return (
      <div key = {bracket_team.bracket_team_id} style = {{ display: 'flex', justifyContent: 'space-between' }}>
        <Typography type = 'body2' style = {{ ...style, flex: 1, minWidth: 0 }}>
          <sup style = {{ marginRight: 5, fontSize: 10 }}>{seed}</sup>{team ? new Team({ team }).getName() : 'Unknown'}
        </Typography>
        {game && game.status !== 'pre' ? <Typography type = 'body2' style = {{ ...style, marginLeft: 5 }}>{game[`${side}_score`] ?? 0}</Typography> : ''}
      </div>
    );
  };

  return (
    <Paper
      style = {{ width: 180, flexShrink: 0, padding: 8, cursor: game ? 'pointer' : 'initial' }}
      hover = {!!game}
      onClick = {() => {
        if (game) {
          const path = Organization.getPath({ organizations, organization_id: fantasy_group.organization_id });
          navigation.game(Url.game({ sport: path, slug: game.game_id }));
        }
      }}
    >
      <div style = {{ display: 'flex', justifyContent: 'space-between' }}>
        <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{region}</Typography>
        <Typography type = 'caption' style = {{ color: theme.info.main }}>{when}</Typography>
      </div>
      {bracket_teams.map(getTeamRow)}
    </Paper>
  );
};

/**
 * The games played for the last spots in the 64 team bracket. Shown only: a pick on the
 * "A / B" line in round 1 already follows whichever of the two wins here.
 */
const OpeningRound = ({ isLargeScreen }: { isLargeScreen: boolean; }) => {
  const bracket_teams = useAppSelector((state) => state.fantasyEntryReducer.bracket_teams);
  const games = useAppSelector((state) => state.fantasyEntryReducer.games);
  const fantasy_group = useAppSelector((state) => state.fantasyEntryReducer.fantasy_group);

  const playIns = getPlayIns(bracket_teams, games);

  if (!playIns.length) {
    return null;
  }

  return (
    <div style = {{ marginBottom: 20 }}>
      <Typography type = 'h6' style = {{ textAlign: 'center', marginBottom: 5 }}>{new FantasyGroup({ fantasy_group }).getPlayInRoundName()}</Typography>
      <div
        style = {{
          display: 'flex',
          gap: 10,
          padding: 5,
          // 6 cards a row, so 12 games land as 6 and 6 like the printed bracket
          maxWidth: 1140,
          margin: '0 auto',
          // a phone would push the bracket itself off screen if 12 of these wrapped
          ...(isLargeScreen ? { flexWrap: 'wrap', justifyContent: 'center' } : { overflowX: 'auto' }),
        }}
      >
        {playIns.map((playIn) => <PlayInCard key = {playIn.bracket_teams[0].bracket_team_id} playIn = {playIn} />)}
      </div>
    </div>
  );
};

export default OpeningRound;
