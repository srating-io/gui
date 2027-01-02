'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'next/navigation';
import PrintIcon from '@esmalley/react-material-icons/Print';
import Chip from '@/components/generic/Chip';
import {
  Button, Columns, Paper, Skeleton, Table, Tbody, Td, Thead, ThemeProvider, Tr, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { Color, Dates, Objector } from '@esmalley/ts-utils';
import { General, Team } from '@srating-io/types';
import HelperGeneral from '@/components/helpers/General';
import HelperTeam from '@/components/helpers/Team';
import Organization from '@/components/helpers/Organization';
import Url from '@/components/helpers/Url';
import {
  FACTOR_ROWS, getEdges, getKeyPhrase, ScoutEdge,
} from '@/components/helpers/Scouting';
import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';

/** The two teams to report on. A game row fits, and so do two teams with no game between them. */
export type ScoutingMatchup = {
  organization_id: string;
  away_team_id: string;
  home_team_id: string;
  teams: {[team_id: string]: Partial<General.Team>};
};

type Report = Extract<Team.getScoutingReportResults, { scouts: unknown }>;

const sectionStyle: React.CSSProperties = { marginTop: 28, textAlign: 'left' };

const ClientSkeleton = () => {
  const skeletons: React.JSX.Element[] = [];
  for (let i = 0; i < 12; i++) {
    skeletons.push(<Skeleton key = {i} style = {{
      width: '100%', height: 40, margin: '5px 0px', padding: 0, transform: 'initial',
    }} />);
  }
  return <div style = {{ padding: '20px 5px' }}>{skeletons}</div>;
};

/**
 * The report itself, from one side's point of view. Rendered on the page and again, while
 * printing, at the top of the body where nothing in the app shell can clip it.
 */
const ScoutingReport = (
  {
    us,
    them,
    report,
    getName,
    sport,
  }:
  {
    us: Team.TeamScout;
    them: Team.TeamScout;
    report: Report;
    getName: (team_id: string | null) => string;
    sport: string;
  },
) => {
  const theme = useTheme();
  const navigation = useNavigation();

  const usName = getName(us.team_id);
  const themName = getName(them.team_id);
  const { advantages, concerns } = getEdges(us, them, usName, themName);

  const headStyle: React.CSSProperties = {
    padding: '4px 6px',
    whiteSpace: 'nowrap',
    backgroundColor: theme.mode === 'light' ? theme.grey[200] : theme.grey[900],
  };
  const cellStyle: React.CSSProperties = { padding: '6px', whiteSpace: 'nowrap' };

  const clickableStyle = {
    '&:hover td': {
      backgroundColor: theme.mode === 'light' ? theme.info.light : theme.info.dark,
    },
    '&:hover': {
      cursor: 'pointer',
    },
  };

  const getStripe = (index: number) => {
    if (theme.mode === 'light') {
      return index % 2 === 0 ? theme.grey[200] : theme.grey[300];
    }
    return index % 2 === 0 ? theme.grey[800] : theme.grey[900];
  };

  const caption = (text: string) => <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 8 }}>{text}</Typography>;

  const edgeList = (title: string, edges: ScoutEdge[], color: string, empty: string) => (
    <Paper style = {{ padding: 16, textAlign: 'left', height: '100%' }}>
      <Typography type = 'subtitle1' style = {{ color, fontWeight: 600 }}>{title}</Typography>
      {edges.length ? edges.map((edge) => (
        <Typography key = {edge.key} type = 'body2' style = {{ marginTop: 8 }}>{edge.text}</Typography>
      )) : <Typography type = 'body2' style = {{ marginTop: 8, color: theme.text.secondary }}>{empty}</Typography>}
    </Paper>
  );

  const keyCard = (scout: Team.TeamScout) => {
    const name = getName(scout.team_id);

    return (
      <Paper style = {{ padding: 16, textAlign: 'left', height: '100%' }}>
        <Typography type = 'subtitle1' style = {{ fontWeight: 600 }}>How {name} wins</Typography>
        {scout.keys.length ? scout.keys.map((key) => (
          <div key = {key.metric} style = {{ display: 'flex', gap: 12, alignItems: 'baseline', marginTop: 12 }}>
            <Typography type = 'h5' style = {{ color: theme.success.main, minWidth: 48 }}>{`${key.wins}-${key.losses}`}</Typography>
            <div>
              <Typography type = 'body2'>when {name} {getKeyPhrase(key)}</Typography>
              <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{`${key.other_wins}-${key.other_losses} otherwise`}</Typography>
            </div>
          </div>
        )) : (
          <Typography type = 'body2' style = {{ marginTop: 8, color: theme.text.secondary }}>
            {scout.rotation.games < 6 ? 'Not enough games yet.' : 'No stat line splits their wins from their losses yet, or too few losses to tell.'}
          </Typography>
        )}
      </Paper>
    );
  };

  const getMatchup = (game: Team.ScoutGame) => {
    const opponent = `${getName(game.opponent_team_id)}${game.opponent_rank ? ` (#${game.opponent_rank})` : ''}`;
    if (game.site === 'neutral') {
      return `vs ${opponent} (N)`;
    }
    return `${game.site === 'home' ? 'vs' : '@'} ${opponent}`;
  };

  const getResult = (game: Team.ScoutGame) => {
    if (game.points === null || game.opponent_points === null) {
      return { text: '-', color: undefined };
    }
    const won = game.points > game.opponent_points;
    return { text: `${won ? 'W' : 'L'} ${game.points}-${game.opponent_points}`, color: won ? theme.success.main : theme.error.main };
  };

  const { similar, rotation } = them;

  const getChangeColor = (better: 'higher' | 'lower' | null, change: number) => {
    if (!better || Math.abs(change) < 1e-9) {
      return undefined;
    }
    const good = better === 'higher' ? change > 0 : change < 0;
    return good ? theme.success.main : theme.error.main;
  };

  return (
    <div style = {{ textAlign: 'left' }}>
      <Typography type = 'h5'>Scouting {themName}</Typography>
      {caption(`${themName}${them.rank ? ` sRating #${them.rank}` : ''} · ${usName}${us.rank ? ` sRating #${us.rank}` : ''}`)}

      <div style = {sectionStyle}>
        <Columns numberOfColumns = {2} breakPoint = {600}>
          {edgeList('Where you have the edge', advantages, theme.success.main, 'No clear edges either way.')}
          {edgeList('What to watch', concerns, theme.warning.main, 'Nothing stands out against you.')}
        </Columns>
        {caption(`From national ranks, out of ${report.number_of_teams} teams. A gap under 40 places is left out.`)}
      </div>

      <div style = {sectionStyle}>
        <Typography type = 'h6'>Keys to winning</Typography>
        {caption('The stat lines that split each team\'s wins from its losses this season')}
        <Columns numberOfColumns = {2} breakPoint = {600}>
          {keyCard(them)}
          {keyCard(us)}
        </Columns>
      </div>

      <div style = {{ ...sectionStyle, overflowX: 'auto' }}>
        <Typography type = 'h6'>{themName} against teams like {usName}</Typography>
        {similar ? (
          <>
            {caption(`Opponents now ranked #${similar.rank_from} to #${similar.rank_to}, around ${usName}${us.rank ? ` at #${us.rank}` : ''}: ${similar.wins}-${similar.losses}`)}
            <Table>
              <Thead>
                <Tr>
                  {['', 'In these games', 'Season', 'Change'].map((label) => <Td key = {label} style = {headStyle}>{label}</Td>)}
                </Tr>
              </Thead>
              <Tbody>
                {FACTOR_ROWS.map((row, index) => {
                  const value = similar.factors[row.id];
                  const season = similar.season[row.id];
                  const change = typeof value === 'number' && typeof season === 'number' ? value - season : null;
                  // a change that rounds away to nothing is shown as nothing, signless and uncolored
                  const shown = change === null ? null : row.format(Math.abs(change));
                  const unchanged = shown === row.format(0);
                  let changeText = '-';
                  if (change !== null) {
                    changeText = unchanged ? row.format(0) : `${change > 0 ? '+' : '-'}${shown}`;
                  }

                  return (
                    <Tr key = {row.id} style = {{ backgroundColor: getStripe(index) }}>
                      <Td style = {cellStyle}>{row.label}</Td>
                      <Td style = {cellStyle}>{typeof value === 'number' ? row.format(value) : '-'}</Td>
                      <Td style = {cellStyle}>{typeof season === 'number' ? row.format(season) : '-'}</Td>
                      <Td style = {{ ...cellStyle, color: change === null || unchanged ? undefined : getChangeColor(row.better, change) }}>{changeText}</Td>
                    </Tr>
                  );
                })}
              </Tbody>
            </Table>

            <Typography type = 'subtitle2' style = {{ marginTop: 16 }}>The games</Typography>
            <Table>
              <Thead>
                <Tr>
                  {['Date', 'Opponent', 'Result'].map((label) => <Td key = {label} style = {headStyle}>{label}</Td>)}
                </Tr>
              </Thead>
              <Tbody>
                {similar.games.map((game, index) => {
                  const result = getResult(game);
                  return (
                    <Tr
                      key = {game.game_id}
                      style = {Objector.extender({}, clickableStyle, { backgroundColor: getStripe(index) })}
                      onClick = {() => navigation.game(Url.game({ sport, game: { slug: game.slug, game_id: game.game_id } }))}
                    >
                      <Td style = {cellStyle}>{Dates.format(game.start_date, 'M j')}</Td>
                      <Td style = {cellStyle}>{getMatchup(game)}</Td>
                      <Td style = {{ ...cellStyle, color: result.color }}>{result.text}</Td>
                    </Tr>
                  );
                })}
              </Tbody>
            </Table>
          </>
        ) : caption(`Not enough games against teams ranked like ${usName} yet.`)}
      </div>

      <div style = {{ ...sectionStyle, overflowX: 'auto' }}>
        <Typography type = 'h6'>{themName} rotation lately</Typography>
        {rotation.players.length ? (
          <>
            {caption(`Last 3 games against the season. ${rotation.depth_season} players average 10+ minutes this season, ${rotation.depth_last3} over the last 3${rotation.last_game_date ? `, through ${Dates.format(rotation.last_game_date, 'M j')}` : ''}.`)}
            <Table>
              <Thead>
                <Tr>
                  {['Player', 'GP', 'MPG', 'Last 3', 'Change', 'PPG', 'Last 3', 'Last game'].map((label, index) => <Td key = {`${label}-${index}`} style = {headStyle}>{label}</Td>)}
                </Tr>
              </Thead>
              <Tbody>
                {rotation.players.map((player, index) => {
                  const change = player.mpg_last3 - player.mpg;
                  let changeColor: string | undefined;
                  if (change >= 5) {
                    changeColor = theme.success.main;
                  } else if (change <= -5) {
                    changeColor = theme.warning.main;
                  }

                  return (
                    <Tr
                      key = {player.player_id}
                      style = {Objector.extender({}, clickableStyle, { backgroundColor: getStripe(index) })}
                      onClick = {() => navigation.player(Url.player({ sport, player: { slug: player.slug, player_id: player.player_id } }))}
                    >
                      <Td style = {cellStyle}>
                        {player.rank ? (
                          // the same superscript rank the box score puts before a name, best to worst
                          <span style = {{
                            verticalAlign: 'super',
                            fontSize: 10,
                            marginRight: 4,
                            color: player.rank_max ? Color.lerpColor(HelperGeneral.getBestColor(), HelperGeneral.getWorstColor(), player.rank / player.rank_max) : undefined,
                          }}>{player.rank}</span>
                        ) : ''}
                        {[player.first_name, player.last_name].filter(Boolean).join(' ') || 'Unknown'}
                      </Td>
                      <Td style = {cellStyle}>{player.games}</Td>
                      <Td style = {cellStyle}>{player.mpg.toFixed(1)}</Td>
                      <Td style = {cellStyle}>{player.mpg_last3.toFixed(1)}</Td>
                      <Td style = {{ ...cellStyle, color: changeColor }}>{Math.abs(change) < 0.05 ? '0.0' : `${change > 0 ? '+' : '-'}${Math.abs(change).toFixed(1)}`}</Td>
                      <Td style = {cellStyle}>{player.ppg.toFixed(1)}</Td>
                      <Td style = {cellStyle}>{player.ppg_last3.toFixed(1)}</Td>
                      <Td style = {{ ...cellStyle, color: player.played_last ? undefined : theme.warning.main }}>{player.played_last ? 'Played' : 'DNP'}</Td>
                    </Tr>
                  );
                })}
              </Tbody>
            </Table>
          </>
        ) : caption('No box scores yet.')}
      </div>
    </div>
  );
};

/** The print copy's page; rendered under a light theme, so paper and ink stay light in dark mode. */
const PrintRoot = ({ children }: { children: React.ReactNode }) => {
  const theme = useTheme();
  return <div id = 'print-root' style = {{ backgroundColor: theme.background.main, color: theme.text.primary }}>{children}</div>;
};

/**
 * A scouting report on the other team in a game: where the two match up, what decides its wins,
 * how it fared against teams like yours, and who it has been playing. Printable.
 */
const Client = (
  { game, report, unavailableText = 'The scouting report is not available for this game yet.' }:
  { game: ScoutingMatchup; report: Report | null; unavailableText?: string; },
) => {
  const searchParams = useSearchParams();
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const favorite_team_ids = useAppSelector((state) => state.favoriteReducer.team_ids);

  const [chosen, setChosen] = useState<string | null>(searchParams?.get('scout_team_id') || null);
  const [printing, setPrinting] = useState(false);

  // only ever true after a click; the print copy has to render before the dialog opens
  useEffect(() => {
    if (!printing) {
      return undefined;
    }

    document.body.classList.add('printing');

    const finish = () => {
      document.body.classList.remove('printing');
      setPrinting(false);
    };

    window.addEventListener('afterprint', finish);
    const frame = window.requestAnimationFrame(() => window.print());

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('afterprint', finish);
      document.body.classList.remove('printing');
    };
  }, [printing]);

  const team_ids = [game.away_team_id, game.home_team_id];

  if (!report || !team_ids.every((team_id) => team_id in report.scouts)) {
    return (
      <div style = {{ padding: 20 }}>
        <Typography type = 'body1'>{unavailableText}</Typography>
      </div>
    );
  }

  // the chosen side, else a favorite playing in this game, else the home team
  const favorite = favorite_team_ids.find((team_id) => team_ids.includes(team_id)) || null;
  const us_id = (chosen && team_ids.includes(chosen) ? chosen : null) || favorite || game.home_team_id;
  const them_id = us_id === game.home_team_id ? game.away_team_id : game.home_team_id;

  const getName = (team_id: string | null) => {
    const team = team_id ? (game.teams[team_id] || report.teams[team_id]) : null;
    return team ? new HelperTeam({ team }).getName() : 'Unknown';
  };

  const sport = Organization.getPath({ organizations, organization_id: game.organization_id });

  const handlePerspective = (team_id: string) => {
    setChosen(team_id);
    // on a click only, never on mount, so a refresh does not scroll the page
    const current = new URLSearchParams(window.location.search);
    current.set('scout_team_id', team_id);
    window.history.replaceState(null, '', `?${current.toString()}`);
  };

  const body = <ScoutingReport us = {report.scouts[us_id]} them = {report.scouts[them_id]} report = {report} getName = {getName} sport = {sport} />;

  return (
    <div style = {{ padding: '20px 5px', maxWidth: 900, margin: 'auto' }}>
      <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        <div style = {{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <Typography type = 'body2'>Scouting as</Typography>
          {team_ids.map((team_id) => (
            <Chip key = {team_id} title = {getName(team_id)} value = {team_id} filled = {team_id === us_id} onClick = {() => handlePerspective(team_id)} />
          ))}
        </div>
        <Button title = 'Print' value = 'print' startIcon = {<PrintIcon style = {{ fontSize: 18 }} />} onClick = {() => setPrinting(true)} />
      </div>
      {body}
      {printing ? createPortal(<ThemeProvider theme = 'light'><PrintRoot>{body}</PrintRoot></ThemeProvider>, document.body) : null}
    </div>
  );
};

export { Client, ClientSkeleton };
