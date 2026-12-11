'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import PrintIcon from '@esmalley/react-material-icons/Print';
import {
  Button, Chip, Columns, Paper, Skeleton, Table, Tbody, Td, Thead, Tr, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { Dates, Objector } from '@esmalley/ts-utils';
import { Game, Team } from '@srating-io/types';
import CompareStatistic, { CompareStatisticRow } from '@/components/generic/CompareStatistic';
import TravelCard from '@/components/generic/Travel/TravelCard';
import TeamSwatch from '@/components/generic/Travel/TeamSwatch';
import HelperTeam from '@/components/helpers/Team';
import HelperGame from '@/components/helpers/Game';
import Organization from '@/components/helpers/Organization';
import Url from '@/components/helpers/Url';
import {
  DEFENSE, formatContinuity, formatExperience, getEdges, OFFENSE, RATINGS, ScoutEdge, ScoutMetricMeta, SHOOTING, STYLE,
} from '@/components/helpers/Scouting';
import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';

type Report = Extract<Team.getScoutingReportResults, { scouts: unknown }>;
type Travel = Extract<Game.getTravelResults, { travels: unknown }>;

const sectionStyle: React.CSSProperties = { marginTop: 24, textAlign: 'left' };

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
 * A scouting report on the other team in a game, from one side's point of view: where the two
 * match up, what each does, who plays, and how they got here. Printable.
 */
const Client = ({ game, report, travel }: { game: Game.GameWithOddsAndTeams; report: Report | null; travel: Travel | null }) => {
  const theme = useTheme();
  const searchParams = useSearchParams();
  const navigation = useNavigation();
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const favorite_team_ids = useAppSelector((state) => state.favoriteReducer.team_ids);

  const [chosen, setChosen] = useState<string | null>(searchParams?.get('scout_team_id') || null);

  // getColors calls useTheme, so it has to run before the early return below
  const colors = new HelperGame({ game }).getColors();

  const team_ids = [game.away_team_id, game.home_team_id];

  if (!report || !team_ids.every((team_id) => team_id in report.scouts)) {
    return (
      <div style = {{ padding: 20 }}>
        <Typography type = 'body1'>The scouting report is not available for this game yet.</Typography>
      </div>
    );
  }

  // the chosen side, else a favorite playing in this game, else the home team
  const favorite = favorite_team_ids.find((team_id) => team_ids.includes(team_id)) || null;
  const us_id = (chosen && team_ids.includes(chosen) ? chosen : null) || favorite || game.home_team_id;
  const them_id = us_id === game.home_team_id ? game.away_team_id : game.home_team_id;
  const us = report.scouts[us_id];
  const them = report.scouts[them_id];

  const getColor = (team_id: string) => (team_id === game.home_team_id ? colors.homeColor : colors.awayColor);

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

  const { advantages, concerns } = getEdges(us, them, getName(us_id), getName(them_id));

  const getRows = (metas: ScoutMetricMeta[], left: object, right: object): CompareStatisticRow[] => metas.map((meta) => {
    const getValue = (row: object) => {
      const value = row[meta.id];
      return typeof value === 'number' ? value : '-';
    };

    return {
      id: meta.id,
      numeric: true,
      organization_ids: [],
      graphable: false,
      sort: meta.sort,
      showDifference: false,
      leftRow: left,
      rightRow: right,
      getLabel: () => meta.label,
      getTooltip: () => meta.tooltip,
      getViews: () => [],
      getValue,
      getDisplayValue: (row: object) => {
        const value = getValue(row);
        return typeof value === 'number' ? meta.format(value) : '-';
      },
    };
  });

  const legend = (
    <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0px 5px' }}>
      {[us_id, them_id].map((team_id, index) => (
        <div key = {team_id} style = {{ display: 'flex', alignItems: 'center', flexDirection: index ? 'row-reverse' : 'row' }}>
          <TeamSwatch color = {getColor(team_id)} style = {index ? { marginRight: 0, marginLeft: 6 } : undefined} />
          <Typography type = 'body2' style = {{ fontWeight: 600 }}>{getName(team_id)}</Typography>
        </div>
      ))}
    </div>
  );

  // a rank badge is colored good to bad, which misreads a metric with no better side, like tempo
  const withoutNeutralRanks = (metas: ScoutMetricMeta[], row: object) => {
    const copy = { ...row };
    for (const meta of metas) {
      if (!meta.sort) {
        delete copy[`${meta.id}_rank`];
      }
    }
    return copy;
  };

  const compareSection = (title: string, caption: string, metas: ScoutMetricMeta[], left: object = us.metrics, right: object = them.metrics) => (
    <div style = {sectionStyle}>
      <Typography type = 'h6'>{title}</Typography>
      <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 4 }}>{caption}</Typography>
      {legend}
      <CompareStatistic rows = {getRows(metas, withoutNeutralRanks(metas, left), withoutNeutralRanks(metas, right))} max = {report.number_of_teams} paper = {false} />
    </div>
  );

  const getRankLine = (scout: Team.TeamScout) => {
    const parts = [
      scout.rank ? `sRating #${scout.rank}` : null,
      scout.net_rank ? `NET #${scout.net_rank}` : null,
      scout.kenpom_rank ? `KenPom #${scout.kenpom_rank}` : null,
      scout.ap_rank ? `AP #${scout.ap_rank}` : null,
    ].filter(Boolean);
    return parts.join(' · ') || 'Unranked';
  };

  const edgeList = (title: string, edges: ScoutEdge[], color: string, empty: string) => (
    <Paper style = {{ padding: 16, textAlign: 'left', height: '100%' }}>
      <Typography type = 'subtitle1' style = {{ color, fontWeight: 600 }}>{title}</Typography>
      {edges.length ? edges.map((edge) => (
        <Typography key = {edge.key} type = 'body2' style = {{ marginTop: 8 }}>{edge.text}</Typography>
      )) : <Typography type = 'body2' style = {{ marginTop: 8, color: theme.text.secondary }}>{empty}</Typography>}
    </Paper>
  );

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

  // some rates are stored 0 to 1 and some 0 to 100; read each column off its own values
  const percentColumns = ['usage_percentage', 'true_shooting_percentage', 'effective_field_goal_percentage', 'three_point_field_goal_percentage', 'offensive_rebound_percentage', 'defensive_rebound_percentage', 'assist_percentage', 'turnover_percentage'];
  const getPlayerValue = (player: Team.ScoutPlayer, column: string): number | null => {
    const value = (player as unknown as Record<string, unknown>)[column];
    return typeof value === 'number' ? value : null;
  };

  const fractionColumns = new Set(percentColumns.filter((column) => them.players.every((player) => {
    const value = getPlayerValue(player, column);
    return value === null || Math.abs(value) <= 1;
  })));

  const formatPlayerValue = (player: Team.ScoutPlayer, column: string) => {
    const value = getPlayerValue(player, column);
    if (value === null) {
      return '-';
    }
    if (percentColumns.includes(column)) {
      return `${(fractionColumns.has(column) ? value * 100 : value).toFixed(1)}`;
    }
    return value.toFixed(1);
  };

  const personnelColumns: { id: string; label: string }[] = [
    { id: 'minutes_per_game', label: 'MPG' },
    { id: 'points_per_game', label: 'PPG' },
    { id: 'usage_percentage', label: 'USG%' },
    { id: 'true_shooting_percentage', label: 'TS%' },
    { id: 'effective_field_goal_percentage', label: 'eFG%' },
    { id: 'three_point_field_goal_attempts_per_game', label: '3PA' },
    { id: 'three_point_field_goal_percentage', label: '3P%' },
    { id: 'offensive_rebound_percentage', label: 'ORB%' },
    { id: 'defensive_rebound_percentage', label: 'DRB%' },
    { id: 'assist_percentage', label: 'AST%' },
    { id: 'turnover_percentage', label: 'TOV%' },
  ];

  const roster = [
    { ...us.metrics, experience: us.experience, continuity: us.continuity },
    { ...them.metrics, experience: them.experience, continuity: them.continuity },
  ];

  const rosterMetas: ScoutMetricMeta[] = [
    RATINGS.find((meta) => meta.id === 'height') as ScoutMetricMeta,
    { id: 'experience', label: 'Experience', tooltip: 'Years of college experience, weighted by minutes', sort: 'higher', format: (value) => formatExperience(value) },
    { id: 'continuity', label: 'Continuity', tooltip: 'Share of minutes played by players back from last season', sort: 'higher', format: (value) => formatContinuity(value) },
  ];

  return (
    <div id = 'scouting-report' style = {{ padding: '20px 5px', maxWidth: 900, margin: 'auto' }}>
      <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, textAlign: 'left' }}>
        <div>
          <Typography type = 'h5'>Scouting {getName(them_id)}</Typography>
          <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block' }}>
            {getName(them_id)}: {getRankLine(them)} · {getName(us_id)}: {getRankLine(us)}
          </Typography>
        </div>
        <div className = 'no-print'>
          <Button title = 'Print' value = 'print' startIcon = {<PrintIcon style = {{ fontSize: 18 }} />} onClick = {() => window.print()} />
        </div>
      </div>

      <div className = 'no-print' style = {{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        <Typography type = 'body2' style = {{ color: theme.text.secondary }}>Scouting as</Typography>
        {team_ids.map((team_id) => (
          <Chip key = {team_id} title = {getName(team_id)} value = {team_id} filled = {team_id === us_id} onClick = {() => handlePerspective(team_id)} />
        ))}
      </div>

      <div style = {sectionStyle}>
        <Columns numberOfColumns = {2} breakPoint = {600}>
          {edgeList('Where you have the edge', advantages, theme.success.main, 'No clear edges either way.')}
          {edgeList('What to watch', concerns, theme.warning.main, 'Nothing stands out against you.')}
        </Columns>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginTop: 6 }}>
          From national ranks, out of {report.number_of_teams} teams. A gap under 40 places is left out.
        </Typography>
      </div>

      {compareSection('Offense', 'Four factors with the ball, national rank beside each', OFFENSE)}
      {compareSection('Defense', 'The same four factors allowed', DEFENSE)}
      {compareSection('Shooting', 'Made and allowed', SHOOTING)}
      {compareSection('Style', 'How each team plays and where its points come from', STYLE)}
      {compareSection('Ratings', 'Per 100 possessions', RATINGS.filter((meta) => meta.id !== 'height'))}
      {compareSection('Roster', 'Size, experience and who is back from last season', rosterMetas, roster[0], roster[1])}

      <div style = {{ ...sectionStyle, overflowX: 'auto' }}>
        <Typography type = 'h6'>{getName(them_id)} personnel</Typography>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 8 }}>Top ten by minutes this season</Typography>
        <Table>
          <Thead>
            <Tr>
              {['#', 'Player', 'Pos', 'Ht', 'Cl', ...personnelColumns.map((column) => column.label)].map((label) => <Td key = {label} style = {headStyle}>{label}</Td>)}
            </Tr>
          </Thead>
          <Tbody>
            {them.players.map((player, index) => (
              <Tr
                key = {player.player_id}
                style = {Objector.extender({}, clickableStyle, { backgroundColor: getStripe(index) })}
                onClick = {() => navigation.player(Url.player({ sport, player: { slug: player.slug, player_id: player.player_id } }))}
              >
                <Td style = {cellStyle}>{player.number || '-'}</Td>
                <Td style = {cellStyle}>{[player.first_name, player.last_name].filter(Boolean).join(' ') || 'Unknown'}</Td>
                <Td style = {cellStyle}>{player.position || '-'}</Td>
                <Td style = {cellStyle}>{player.height || '-'}</Td>
                <Td style = {cellStyle}>{player.class_year || '-'}</Td>
                {personnelColumns.map((column) => <Td key = {column.id} style = {cellStyle}>{formatPlayerValue(player, column.id)}</Td>)}
              </Tr>
            ))}
          </Tbody>
        </Table>
        {!them.players.length ? <Typography type = 'body2' style = {{ color: theme.text.secondary, marginTop: 8 }}>No player stats yet.</Typography> : ''}
      </div>

      <div style = {{ ...sectionStyle, overflowX: 'auto' }}>
        <Typography type = 'h6'>{getName(them_id)} recent games</Typography>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginBottom: 8 }}>Last ten, newest first</Typography>
        <Table>
          <Thead>
            <Tr>
              {['Date', 'Opponent', 'Result'].map((label) => <Td key = {label} style = {headStyle}>{label}</Td>)}
            </Tr>
          </Thead>
          <Tbody>
            {them.recent.map((recent, index) => {
              const won = recent.points !== null && recent.opponent_points !== null && recent.points > recent.opponent_points;
              let prefix = recent.site === 'home' ? 'vs' : '@';
              let suffix = '';
              if (recent.site === 'neutral') {
                prefix = 'vs';
                suffix = ' (N)';
              }

              return (
                <Tr
                  key = {recent.game_id}
                  style = {Objector.extender({}, clickableStyle, { backgroundColor: getStripe(index) })}
                  onClick = {() => navigation.game(Url.game({ sport, game: { slug: recent.slug, game_id: recent.game_id } }))}
                >
                  <Td style = {cellStyle}>{Dates.format(recent.start_date, 'M j')}</Td>
                  <Td style = {cellStyle}>{`${prefix} ${getName(recent.opponent_team_id)}${suffix}`}</Td>
                  <Td style = {{ ...cellStyle, color: won ? theme.success.main : theme.error.main }}>{`${won ? 'W' : 'L'} ${recent.points ?? '-'}-${recent.opponent_points ?? '-'}`}</Td>
                </Tr>
              );
            })}
          </Tbody>
        </Table>
      </div>

      {travel ? (
        <div style = {sectionStyle}>
          <TravelCard game = {game} travels = {travel.travels} teams = {{ ...travel.teams, ...game.teams }} locations = {travel.locations} />
        </div>
      ) : ''}
    </div>
  );
};

export { Client, ClientSkeleton };
