import { Dates } from '@esmalley/ts-utils';
import { General } from '@srating-io/types';
import HelperTeam from '@/components/helpers/Team';

/**
 * The survivor slate as one row per team that could be chosen, plus the filtering, ordering and
 * grouping the list applies to them. Pure, so the list and the best-available strip read the
 * same rows in the same order.
 */

// Mirrors FantasySlate.SlateTeamSummary and FantasySlate.FutureValue in @srating-io/types; import
// those instead once the gui is on a types version that has them.
export type SlateTeamSummary = {
  conference_id: string | null;
  rank: number | null;
  elo_rank: number | null;
  ap_rank: number | null;
  coaches_rank: number | null;
  wins: number | null;
  losses: number | null;
};

export type FutureValue = {
  games: number;
  favored: number;
};

export type SlateRow = {
  key: string;
  game: General.Game;
  team_id: string;
  opponent_id: string;
  /** false for the away side; a neutral site game still reads "vs" */
  atHome: boolean;
  teamName: string;
  opponentName: string;
  summary: SlateTeamSummary | null;
  opponentSummary: SlateTeamSummary | null;
  winProbability: number | null;
  /** this team's elo minus its opponent's, the free ordering */
  eloGap: number | null;
  started: boolean;
  used: boolean;
};

export type RowFilters = {
  conferences: string[];
  gamesFilter: string;
  rankKey: string;
  search: string;
  hideUsed: boolean;
};

/** One game with both of its sides, so either can be picked from the same place. */
export type SlateGame = {
  game_id: string;
  /** the safest side that matched the filters, which places the game in the list */
  lead: SlateRow;
  /** both sides, safest first, whether or not they matched */
  sides: SlateRow[];
};

export type GameGroup = {
  key: string;
  label: string;
  games: SlateGame[];
};

/** A pick is a team in one game; a team can play twice on a slate, so its id alone names both. */
export const getRowKey = (game_id: string, team_id: string): string => `${game_id}-${team_id}`;

export const buildRows = (
  {
    games,
    teams,
    game_id_x_game_outlook,
    team_id_x_team_summary,
    used_team_ids,
  }:
  {
    games: General.Games;
    teams: General.Teams;
    game_id_x_game_outlook: {[game_id: string]: General.GameOutlook};
    team_id_x_team_summary: {[team_id: string]: SlateTeamSummary};
    used_team_ids: string[];
  },
): SlateRow[] => {
  const rows: SlateRow[] = [];
  const nameOf = (team_id: string) => (teams[team_id] ? new HelperTeam({ team: teams[team_id] }).getName() : 'Unknown');

  for (const game_id in games) {
    const game = games[game_id];
    const outlook = game_id_x_game_outlook[game_id] || null;
    const started = game.status !== 'pre';

    const sides = [
      { team_id: game.home_team_id, opponent_id: game.away_team_id, isHome: true },
      { team_id: game.away_team_id, opponent_id: game.home_team_id, isHome: false },
    ];

    for (const { team_id, opponent_id, isHome } of sides) {
      let own: number | null = null;
      let other: number | null = null;
      let probability: number | null = null;

      if (outlook) {
        own = isHome ? outlook.elo_home : outlook.elo_away;
        other = isHome ? outlook.elo_away : outlook.elo_home;
        probability = isHome ? outlook.win_probability_home : outlook.win_probability_away;
      }

      rows.push({
        key: getRowKey(game_id, team_id),
        game,
        team_id,
        opponent_id,
        atHome: isHome || +game.neutral_site === 1,
        teamName: nameOf(team_id),
        opponentName: nameOf(opponent_id),
        summary: team_id_x_team_summary[team_id] || null,
        opponentSummary: team_id_x_team_summary[opponent_id] || null,
        winProbability: probability === null || probability === undefined ? null : +probability,
        eloGap: own !== null && other !== null ? own - other : null,
        started,
        used: used_team_ids.includes(team_id),
      });
    }
  }

  return rows;
};

export const getRank = (summary: SlateTeamSummary | null, rankKey: string): number | null => {
  if (!summary || !(rankKey in summary)) {
    return null;
  }

  const value = summary[rankKey as keyof SlateTeamSummary];

  return value === null || value === undefined ? null : +value;
};

/** The selected row survives every filter, so a choice never disappears from under its owner. */
export const filterRows = (rows: SlateRow[], filters: RowFilters, selectedKey: string | null): SlateRow[] => {
  const search = filters.search.trim().toLowerCase();
  const limits: {[filter: string]: number} = { top_25: 25, top_50: 50 };
  const limit = limits[filters.gamesFilter] ?? null;

  return rows.filter((row) => {
    if (row.key === selectedKey) {
      return true;
    }

    if (filters.hideUsed && row.used) {
      return false;
    }

    if (filters.conferences.length && !filters.conferences.includes((row.summary && row.summary.conference_id) || '')) {
      return false;
    }

    if (limit !== null) {
      const rank = getRank(row.summary, filters.rankKey);

      if (rank === null || rank > limit) {
        return false;
      }
    }

    if (search && !row.teamName.toLowerCase().includes(search) && !row.opponentName.toLowerCase().includes(search)) {
      return false;
    }

    return true;
  });
};

/**
 * Safest first: win probability when the caller can see it, else the elo gap, which every caller
 * gets. Rows with neither sink, and start time breaks ties so a day reads in order.
 */
export const sortRows = (rows: SlateRow[], byProbability: boolean): SlateRow[] => {
  const score = (row: SlateRow): number => {
    if (byProbability) {
      return row.winProbability === null ? -Infinity : row.winProbability;
    }

    return row.eloGap === null ? -Infinity : row.eloGap;
  };

  return [...rows].sort((a, b) => {
    const diff = score(b) - score(a);

    if (diff !== 0 && !Number.isNaN(diff)) {
      return diff;
    }

    return +a.game.start_timestamp - +b.game.start_timestamp;
  });
};

/** Both rows of every game, in the order given. Kept apart from the filters, so a game's pair is stable. */
export const getSides = (rows: SlateRow[]): {[game_id: string]: SlateRow[]} => {
  const game_id_x_sides: {[game_id: string]: SlateRow[]} = {};

  for (const row of rows) {
    const { game_id } = row.game;

    if (!(game_id in game_id_x_sides)) {
      game_id_x_sides[game_id] = [];
    }

    game_id_x_sides[game_id].push(row);
  }

  return game_id_x_sides;
};

/**
 * `rows` is what matched, in order; `game_id_x_sides` supplies the side of a game that did not match.
 * By conference, a game between two conferences is listed under both.
 */
export const groupGames = (
  rows: SlateRow[],
  game_id_x_sides: {[game_id: string]: SlateRow[]},
  groupBy: 'day' | 'conference',
  conferences: General.Conferences,
): GameGroup[] => {
  const groups: {[key: string]: GameGroup} = {};
  const added = new Set<string>();

  for (const row of rows) {
    let key: string;
    let label: string;

    if (groupBy === 'day') {
      key = row.game.start_date;
      label = Dates.format(Dates.parse(`${key}T12:00:00Z`), 'D, M j');
    } else {
      const conference_id = row.summary && row.summary.conference_id;
      const conference = conference_id ? conferences[conference_id] : null;

      key = conference_id || 'other';
      label = conference ? (conference.code || conference.name) : 'Other';
    }

    if (!(key in groups)) {
      groups[key] = { key, label, games: [] };
    }

    const { game_id } = row.game;

    // the other side of a game already listed here
    if (added.has(`${key}-${game_id}`)) {
      continue;
    }

    added.add(`${key}-${game_id}`);
    groups[key].games.push({ game_id, lead: row, sides: game_id_x_sides[game_id] });
  }

  return Object.values(groups).sort((a, b) => {
    // days in order; conferences by name with the unknowns last
    if (groupBy === 'day') {
      return a.key > b.key ? 1 : -1;
    }

    if (a.key === 'other' || b.key === 'other') {
      return a.key === 'other' ? 1 : -1;
    }

    return a.label.localeCompare(b.label);
  });
};
