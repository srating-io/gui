'use client';

import { useState } from 'react';

import { ChartPercentileRadar, RadarPlayer } from '@/components/generic/Chart';
import CompareStatistic, { CompareStatisticRow } from '@/components/generic/CompareStatistic';
import OptionPicker from '@/components/generic/OptionPicker';
import HelperTeam from '@/components/helpers/Team';
import Organization from '@/components/helpers/Organization';
import Radar from '@/components/helpers/Radar';
import TableColumns from '@/components/helpers/TableColumns';
import useTeamColors from '@/components/generic/Compare/useTeamColors';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/compare-slice';
import { getPositionGroup, PositionGroup } from './positions';
import { Objector } from '@esmalley/ts-utils';
import Chip from '@/components/generic/Chip';
import { Typography, useTheme } from '@esmalley/react-material-ui';
import { Basketball, Football, General } from '@srating-io/types';

type Side = 'away' | 'home';
type Row = Basketball.PlayerStatisticRanking | Football.PlayerStatisticRanking;

const footballGroups: { value: PositionGroup; title: string; volume: string; skills: string[] }[] = [
  {
    value: 'passing',
    title: 'Passing',
    volume: 'passing_attempts',
    skills: ['adjusted_passing_rating', 'passing_completion_percentage', 'passing_yards_per_attempt', 'passing_yards_per_game', 'passing_touchdowns_per_game'],
  },
  {
    value: 'rushing',
    title: 'Rushing',
    volume: 'rushing_attempts',
    skills: ['rushing_yards_per_game', 'rushing_yards_per_attempt', 'rushing_attempts_per_game', 'rushing_touchdowns_per_game', 'rushing_long'],
  },
  {
    value: 'receiving',
    title: 'Receiving',
    volume: 'receiving_yards',
    skills: ['receiving_yards_per_game', 'receiving_yards_per_reception', 'receptions_per_game', 'receiving_touchdowns_per_game', 'receiving_long'],
  },
];

// ranked most first, which would mark the worse player as better. turnover % is left out for the same reason
const rankedBackwards = ['passing_interceptions_per_game'];

const basketballKeys = [
  'rank',
  'minutes_per_game',
  'points_per_game',
  'player_efficiency_rating',
  'offensive_rating',
  'defensive_rating',
  'effective_field_goal_percentage',
  'true_shooting_percentage',
  'usage_percentage',
  'assist_percentage',
  'total_rebound_percentage',
  'steal_percentage',
  'block_percentage',
];

/** One player from each team, side by side. Starts on whoever each team leans on most. */
const HeadToHead = (
  { player_statistic_rankings, players }:
  {
    player_statistic_rankings: Basketball.PlayerStatisticRankings | Football.PlayerStatisticRankings;
    players: General.Players;
  },
) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { homeColor, awayColor } = useTeamColors();
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const home_team_id = useAppSelector((state) => state.compareReducer.home_team_id);
  const away_team_id = useAppSelector((state) => state.compareReducer.away_team_id);
  const home_player_id = useAppSelector((state) => state.compareReducer.home_player_id);
  const away_player_id = useAppSelector((state) => state.compareReducer.away_player_id);
  const teams = useAppSelector((state) => state.compareReducer.teams);
  const [chosenGroup, setChosenGroup] = useState<PositionGroup | null>(null);

  const isCFB = organization_id === Organization.getCFBID();

  const getGroup = (player_id: string | null) => (
    player_id && players[player_id] ? getPositionGroup(players[player_id].position, organization_id) : null
  );

  // a quarterback against a receiver shares no stats, so football compares inside one group
  const group = isCFB ? chosenGroup || getGroup(away_player_id) || getGroup(home_player_id) || 'passing' : null;
  const football = footballGroups.find((row) => row.value === group);
  const volume = football?.volume || 'minutes_per_game';

  const getRoster = (team_id: string | null): Row[] => (
    Object.values(player_statistic_rankings || {})
      .filter((row: Row) => row.team_id === team_id && row.player_id in players && (!group || getGroup(row.player_id) === group))
      .sort((a: Row, b: Row) => (b[volume] || 0) - (a[volume] || 0))
  );

  const getSide = (side: Side) => {
    const team_id = side === 'home' ? home_team_id : away_team_id;
    const player_id = side === 'home' ? home_player_id : away_player_id;
    const roster = getRoster(team_id);

    return { team_id, roster, selected: roster.find((row) => row.player_id === player_id) || roster[0] };
  };

  const away = getSide('away');
  const home = getSide('home');

  const getName = (row: Row) => {
    const player = players[row.player_id];
    return `${player.first_name} ${player.last_name}`;
  };

  const handlePlayer = (side: Side, player_id: string | number | null) => {
    dispatch(setDataKey({ key: side === 'home' ? 'home_player_id' : 'away_player_id', value: player_id ? String(player_id) : null }));
  };

  const handleGroup = (value: PositionGroup) => {
    setChosenGroup(value);
    handlePlayer('away', null);
    handlePlayer('home', null);
  };

  const getPicker = (side: Side) => {
    const { team_id, roster, selected } = side === 'home' ? home : away;

    return (
      <div style = {{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: side === 'home' ? 'flex-end' : 'flex-start' }}>
        <Typography type = 'caption' style = {{ color: theme.text.secondary, padding: '0px 5px' }}>
          {new HelperTeam({ team: team_id && teams[team_id] }).getName()}
        </Typography>
        {
          selected ?
            <OptionPicker
              buttonName = {getName(selected)}
              options = {roster.map((row) => ({
                value: row.player_id,
                label: getName(row),
                sublabel: [
                  players[row.player_id].position,
                  'minutes_per_game' in row && !isCFB ? `${row.minutes_per_game} MPG` : null,
                ].filter(Boolean).join(' · '),
              }))}
              selected = {[selected.player_id]}
              actionHandler = {(value) => { handlePlayer(side, value); }}
              isRadio = {true}
            /> :
            <Typography type = 'body2' style = {{ padding: 5 }}>No player stats yet</Typography>
        }
      </div>
    );
  };

  const getComparison = () => {
    if (!away.selected || !home.selected) {
      return null;
    }

    const columns = Objector.deepClone(TableColumns.getColumns({ organization_id, view: 'player' }));

    const keys = isCFB && group ?
      TableColumns.getViewableColumns({ organization_id, view: 'compare', columnView: group, customColumns: [], positions: [group], career: false }) :
      basketballKeys;

    const rows = keys
      .filter((key) => key in columns && !['name', 'team_name', ...rankedBackwards].includes(key))
      .map((key) => ({ ...columns[key], leftRow: away.selected, rightRow: home.selected } as CompareStatisticRow));

    const getSpokes = (stats: Row) => Radar.getSpokes({ organization_id, columns, stats, keys: football?.skills });

    const versus: [RadarPlayer, RadarPlayer] = [
      { name: getName(away.selected), color: awayColor, spokes: getSpokes(away.selected) },
      { name: getName(home.selected), color: homeColor, spokes: getSpokes(home.selected) },
    ];

    const max = away.selected.max || 0;

    return (
      <div style = {{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20 }}>
        <div style = {{ flex: '1 1 320px', maxWidth: 600, minWidth: 0 }}>
          <CompareStatistic max = {max} paper = {true} rows = {rows} />
        </div>
        <div style = {{ flex: '1 1 320px', maxWidth: 600, minWidth: 0 }}>
          <ChartPercentileRadar max = {max} versus = {versus} />
        </div>
      </div>
    );
  };

  return (
    <div style = {{ maxWidth: 1240, margin: 'auto', padding: '0px 5px 20px 5px' }}>
      {
        isCFB ?
          <div style = {{ display: 'flex', justifyContent: 'center' }}>
            {footballGroups.map(({ value, title }) => (
              <Chip key = {value} style = {{ margin: 5 }} filled = {value === group} value = {value} title = {title} onClick = {() => { handleGroup(value); }} />
            ))}
          </div>
          : ''
      }
      <div style = {{ display: 'flex', justifyContent: 'space-between', gap: 10, maxWidth: 1240, margin: '0px auto 10px auto' }}>
        {getPicker('away')}
        {getPicker('home')}
      </div>
      {getComparison()}
    </div>
  );
};

export default HeadToHead;
