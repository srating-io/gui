'use client';

import { useMemo, useState } from 'react';
import { Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { Fantasy, General } from '@srating-io/types';
import { useAppSelector } from '@/redux/hooks';
import Organization from '@/components/helpers/Organization';
import useSurvivorSelect from './useSurvivorSelect';
import FilterBar from './FilterBar';
import BestAvailable from './BestAvailable';
import SlateGames from './SlateGames';
import {
  FutureValue, SlateTeamSummary, buildRows, filterRows, groupGames, sortRows,
} from './rows';

/**
 * One slate as a list of games, the safest pick first, grouped by day or by conference. Each opens
 * to pick either side.
 *
 * Built so a free entry can play it properly: the order and the edge column come from elo, which
 * is never withheld. A subscriber's win probability takes over the ordering when it is there, and a
 * free entry sees the lock in its column instead.
 */
const Slate = (
  {
    fantasy_slate,
    fantasy_entry,
    games,
    teams,
    game_id_x_game_outlook,
    team_id_x_team_summary,
    team_id_x_future_value,
    used_team_ids,
    selected_key,
    locked,
    onSelected,
  }:
  {
    fantasy_slate: Fantasy.FantasySlate;
    fantasy_entry: Fantasy.FantasyEntry | null;
    games: General.Games;
    teams: General.Teams;
    game_id_x_game_outlook: {[game_id: string]: General.GameOutlook};
    team_id_x_team_summary: {[team_id: string]: SlateTeamSummary};
    team_id_x_future_value: {[team_id: string]: FutureValue} | null | false;
    used_team_ids: string[];
    selected_key: string | null;
    locked: boolean;
    onSelected: (fantasy_selections: Fantasy.FantasySelections) => void;
  },
) => {
  const theme = useTheme();

  const conferenceFilter = useAppSelector((state) => state.displayReducer.conferences);
  const gamesFilter = useAppSelector((state) => state.displayReducer.gamesFilter);
  const rankKey = useAppSelector((state) => state.displayReducer.rank);
  const conferences = useAppSelector((state) => state.dictionaryReducer.conference);
  const hideUsed = useAppSelector((state) => state.fantasyGroupReducer.hide_used_teams);

  const [search, setSearch] = useState('');
  const [groupBy, setGroupBy] = useState<'day' | 'conference'>('day');

  const { selectedKey, sending, toggle } = useSurvivorSelect({
    fantasy_slate,
    fantasy_entry,
    selected_key,
    onSelected,
  });

  const rows = useMemo(() => buildRows({
    games,
    teams,
    game_id_x_game_outlook,
    team_id_x_team_summary: team_id_x_team_summary || {},
    used_team_ids,
  }), [games, teams, game_id_x_game_outlook, team_id_x_team_summary, used_team_ids]);

  // a subscriber's slate carries probabilities; a free one carries none at all
  const byProbability = rows.some((row) => row.winProbability !== null);

  const sorted = useMemo(() => sortRows(rows, byProbability), [rows, byProbability]);

  const ordered = useMemo(() => filterRows(sorted, {
    conferences: conferenceFilter,
    gamesFilter,
    rankKey,
    search,
    hideUsed,
  }, selectedKey), [sorted, conferenceFilter, gamesFilter, rankKey, search, hideUsed, selectedKey]);

  const groups = useMemo(() => groupGames(ordered, sorted, groupBy, conferences || {}), [ordered, sorted, groupBy, conferences]);

  const first = Object.values(games)[0];

  if (!first) {
    return (
      <Paper style = {{ padding: 16 }}>
        <Typography type = 'body1' style = {{ color: theme.text.secondary }}>No games on this one.</Typography>
      </Paper>
    );
  }

  // what a rank is colored against
  const numberOfTeams = Organization.getNumberOfTeams({ organization_id: first.organization_id, division_id: first.division_id, season: first.season });

  return (
    <div>
      <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
        {
          locked
            ? 'This one is closed.'
            : 'Pick one team to win. Open a game to pick either side, and pick it again to clear it.'
        }
      </Typography>
      <FilterBar
        search = {search}
        onSearch = {setSearch}
        groupBy = {groupBy}
        onGroupBy = {setGroupBy}
      />
      <BestAvailable
        rows = {ordered}
        selectedKey = {selectedKey}
        sending = {sending}
        locked = {locked}
        byProbability = {byProbability}
        rankKey = {rankKey}
        numberOfTeams = {numberOfTeams}
        onToggle = {(row) => toggle(row.game, row.team_id)}
      />
      <SlateGames
        groups = {groups}
        selectedKey = {selectedKey}
        sending = {sending}
        locked = {locked}
        byProbability = {byProbability}
        team_id_x_future_value = {team_id_x_future_value}
        rankKey = {rankKey}
        numberOfTeams = {numberOfTeams}
        onToggle = {(row) => toggle(row.game, row.team_id)}
      />
    </div>
  );
};

export default Slate;
