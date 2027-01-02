'use client';

import React, { useState } from 'react';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/compare-slice';
import { getPositionGroup, PositionGroup } from './positions';
import RankTable from '@/components/generic/RankTable';
import HelperTeam from '@/components/helpers/Team';
import Url from '@/components/helpers/Url';
import Organization from '@/components/helpers/Organization';
import TableColumns from '@/components/helpers/TableColumns';
import ClassSpan from '@/components/generic/ClassSpan';
import { Objector } from '@esmalley/ts-utils';
import { useNavigation } from '@/components/hooks/useNavigation';
import Chip from '@/components/generic/Chip';
import { Typography } from '@esmalley/react-material-ui';
import { Basketball, Football, General } from '@srating-io/types';


/**
 * The main wrapper div for all the contents
 */
const Contents = ({ children }): React.JSX.Element => {
  return (
    <div style = {{ padding: '0px 5px 20px 5px', textAlign: 'center' }}>
      {children}
    </div>
  );
};


/**
 * Both teams' players in one table per position. The game matchup reuses it, so the compare page's
 * redux values are only the fallback for what a caller does not pass.
 */
const Client = (
  {
    player_statistic_rankings,
    players,
    player_team_seasons,
    teams: teamsProp,
    hideLowerBench: hideLowerBenchProp,
    topPlayersOnly: topPlayersOnlyProp,
    sessionStorageKey: sessionStorageKeyProp,
  }:
  {
    player_statistic_rankings: Basketball.PlayerStatisticRankings | Football.PlayerStatisticRankings;
    players: General.Players;
    player_team_seasons: General.PlayerTeamSeasons;
    teams?: General.Teams;
    hideLowerBench?: boolean;
    topPlayersOnly?: boolean;
    sessionStorageKey?: string;
  },
) => {
  // console.time('Player.Client')
  // console.time('Player.Client.logic')
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const path = Organization.getPath({ organizations, organization_id });
  const sessionStorageKey = sessionStorageKeyProp || `${path}.COMPARE.PLAYER`;
  const [view, setView] = useState<string>('overview');
  const compareTeams = useAppSelector((state) => state.compareReducer.teams);
  const compareHideLowerBench = useAppSelector((state) => state.compareReducer.hideLowerBench);
  const compareTopPlayersOnly = useAppSelector((state) => state.compareReducer.topPlayersOnly);
  const teams = teamsProp || compareTeams;
  const hideLowerBench = hideLowerBenchProp ?? compareHideLowerBench;
  const topPlayersOnly = topPlayersOnlyProp ?? compareTopPlayersOnly;

  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  // useEffect(() => {
  //   console.timeEnd('Player.Client')
  // })

  const player_id_x_player_team_season = {};

  for (const player_team_season_id in player_team_seasons) {
    const row = player_team_seasons[player_team_season_id];
    player_id_x_player_team_season[row.player_id] = row;
  }

  const groups: {[group in PositionGroup]?: string[]} = {};
  let topPlayers: string[] = [];
  const player_id_x_stats = {};
  const team_id_x_stats = {};

  for (const player_id in players) {
    const group = getPositionGroup(players[player_id].position, organization_id);

    if (group) {
      (groups[group] ??= []).push(player_id);
    }
  }

  for (const player_statistic_ranking_id in player_statistic_rankings) {
    // height rides along on the row so the table can show and sort it
    const row: (Basketball.PlayerStatisticRanking | Football.PlayerStatisticRanking) & { height?: General.Player['height'] } = player_statistic_rankings[player_statistic_ranking_id];

    if (!(row.team_id in team_id_x_stats)) {
      team_id_x_stats[row.team_id] = [];
    }

    if (!(row.player_id in players)) {
      continue;
    }

    row.height = players[row.player_id].height;
    team_id_x_stats[row.team_id].push(row);
    player_id_x_stats[row.player_id] = row;
  }

  for (const team_id in team_id_x_stats) {
    team_id_x_stats[team_id].sort((a, b) => {
      if (
        (!a.minutes_per_game && !b.minutes_per_game) ||
        (a.minutes_per_game === b.minutes_per_game)
      ) {
        return 0;
      }
      return a.minutes_per_game > b.minutes_per_game ? -1 : 1;
    });

    if (team_id_x_stats[team_id].length) {
      topPlayers = topPlayers.concat(team_id_x_stats[team_id].map((row) => row.player_id).slice(0, 6));
    }
  }


  const getColumns = (position: string) => {
    let columnView = view;

    if (position !== 'all') {
      columnView = position;
    }

    if (position === 'all') {
      if (view === 'overview') {
        return ['rank', 'name', 'team_name', 'height', 'minutes_per_game', 'points_per_game', 'player_efficiency_rating', 'efficiency_rating', 'offensive_rating', 'defensive_rating', 'effective_field_goal_percentage', 'true_shooting_percentage', 'usage_percentage'];
      }
      if (view === 'offensive') {
        return ['rank', 'name', 'team_name', 'field_goal_percentage', 'two_point_field_goal_percentage', 'three_point_field_goal_percentage', 'free_throw_percentage', 'assist_percentage', 'turnover_percentage'];
      }
      if (view === 'defensive') {
        return ['rank', 'name', 'team_name', 'offensive_rebound_percentage', 'defensive_rebound_percentage', 'steal_percentage', 'block_percentage'];
      }
    }
    return TableColumns.getViewableColumns({ organization_id, view: 'compare', columnView, customColumns: [], positions: [position], career: false });
  };

  const getPlayerHref = (player_id: string) => {
    return Url.player({ sport: path, player: players?.[player_id], slug: player_id });
  };

  const handleClick = (player_id: string) => {
    navigation.player(getPlayerHref(player_id));
  };


  const headCells = Objector.deepClone(TableColumns.getColumns({ organization_id, view: 'player' }));

  headCells.team_name.sticky = true;
  headCells.team_name.widths = {
    default: 50,
    425: 45,
  };

  let statDisplay = [
    {
      label: 'Overview',
      value: 'overview',
    },
    {
      label: 'Offense',
      value: 'offensive',
    },
    {
      label: 'Defense',
      value: 'defensive',
    },
  ];

  if (Organization.getCFBID() === organization_id) {
    statDisplay = [];
  }

  const statDisplayChips: React.JSX.Element[] = [];

  const handleView = (value) => {
    sessionStorage.setItem(`${sessionStorageKey}.VIEW`, value);
    setView(value);
  };

  for (let i = 0; i < statDisplay.length; i++) {
    statDisplayChips.push(
      <Chip
        key = {statDisplay[i].value}
        style = {{ margin: '5px 5px 10px 5px' }}
        filled = {view === statDisplay[i].value}
        value = {statDisplay[i].value }
        onClick = {() => { handleView(statDisplay[i].value); }}
        title = {statDisplay[i].label}
      />,
    );
  }

  // the game page decides this for itself, and has no chip for it
  if (topPlayersOnlyProp === undefined && organization_id !== Organization.getCFBID()) {
    statDisplayChips.push(
      <Chip
        key = 'top-players'
        style = {{ margin: '5px 5px 10px 20px' }}
        filled = {topPlayersOnly}
        value = 'top-players'
        onClick = {() => { dispatch(setDataKey({ key: 'topPlayersOnly', value: !topPlayersOnly })); }}
        title = 'Top players'
      />,
    );
  }

  const sections: { group: PositionGroup; title: string; columns: string }[] = [
    { group: 'guards', title: 'Guards', columns: 'all' },
    { group: 'forwards', title: 'Forwards', columns: 'all' },
    { group: 'centers', title: 'Centers', columns: 'all' },
    { group: 'other', title: 'Other', columns: 'all' },
    { group: 'passing', title: 'Passing', columns: 'passing' },
    { group: 'rushing', title: 'Rushing', columns: 'rushing' },
    { group: 'receiving', title: 'Receiving', columns: 'receiving' },
  ];

  const getRows = (player_ids) => {
    const rows: Basketball.PlayerStatisticRanking[] | Football.PlayerStatisticRanking[] = [];

    for (let i = 0; i < player_ids.length; i++) {
      if (player_ids[i] in player_id_x_stats) {
        const stats = player_id_x_stats[player_ids[i]];

        if (
          hideLowerBench &&
          stats.minutes_per_game < 3 &&
          Organization.getCFBID() !== organization_id
        ) {
          continue;
        }

        const player = (player_ids[i] in players && players[player_ids[i]]) || null;

        if (!player) {
          continue;
        }

        stats.name = `${player.first_name.charAt(0)}. ${player.last_name}`;

        if (player.player_id in player_id_x_player_team_season && player_id_x_player_team_season[player.player_id].class_year) {
          stats.name = <><ClassSpan class_year={player_id_x_player_team_season && player_id_x_player_team_season[player.player_id].class_year} />{stats.name}</>;
        }

        const teamHelper = new HelperTeam({ team: teams[stats.team_id] });
        stats.team_name = teamHelper.getNameShort();

        rows.push(stats);
      }
    }

    return rows;
  };

  const getTable = (player_ids, position) => {
    let defaultSortOrderBy = 'minutes_per_game';

    if (Organization.getCFBID() === organization_id) {
      defaultSortOrderBy = 'rank';
    }

    return (
      <RankTable
        rows={getRows(player_ids)}
        columns={headCells}
        displayColumns={getColumns(position)}
        rowKey = 'player_id'
        defaultSortOrder = 'asc'
        defaultSortOrderBy = {defaultSortOrderBy}
        sessionStorageKey = {sessionStorageKey}
        getRankSpanMax = {() => 5300} // todo update when implementing CFB compare tool
        handleRowClick={handleClick}
        getRowHref={getPlayerHref}
      />
    );
  };

  // console.timeEnd('Player.Client.logic')
  return (
    <Contents>
      <div style = {{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
        {statDisplayChips}
      </div>
      {
        topPlayersOnly ?
          <>
            <Typography type='h6'>Each team top 6 MPG</Typography>
            {getTable(topPlayers, 'all')}
          </> :
          sections.map(({ group, title, columns }) => {
            const player_ids = groups[group];

            // mostly players who have not been on the floor, so there is often nobody to list
            if (group === 'other' && !getRows(player_ids || []).length) {
              return '';
            }

            return player_ids ?
              <React.Fragment key = {group}>
                <Typography type='h6'>{title}</Typography>
                {getTable(player_ids, columns)}
              </React.Fragment>
              : '';
          })
      }
    </Contents>
  );
};

export { Client };
