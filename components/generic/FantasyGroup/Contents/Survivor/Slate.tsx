'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { Fantasy, General } from '@srating-io/types';
import { useAppSelector } from '@/redux/hooks';
import Organization from '@/components/helpers/Organization';
import useSurvivorSelect from './useSurvivorSelect';
import FilterBar from './FilterBar';
import BestAvailable from './BestAvailable';
import SlateGames from './SlateGames';
import {
  FutureValue, SlateRow, SlateTeamSummary, buildRows, filterRows, getSides, groupGames, sortRows,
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

  // one function for good, since the rows are memoized and a new one would redraw them all
  const toggleRef = useRef(toggle);

  useEffect(() => {
    toggleRef.current = toggle;
  });

  const handleToggle = useCallback((row: SlateRow) => toggleRef.current(row.game, row.team_id), []);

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

  const sides = useMemo(() => getSides(sorted), [sorted]);

  const groups = useMemo(() => groupGames(ordered, sides, groupBy, conferences || {}), [ordered, sides, groupBy, conferences]);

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
      {
        // the card above says why when picking is off
        locked ? '' : (
          <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
            Pick one team to win. Open a game to pick either side, and pick it again to clear it.
          </Typography>
        )
      }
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
        onToggle = {handleToggle}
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
        onToggle = {handleToggle}
      />
    </div>
  );
};

export default Slate;
