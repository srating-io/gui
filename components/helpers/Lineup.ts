import { GameStint, Team } from '@srating-io/types';

/**
 * Lineups and on/off from team.getLineups: every stint the team played, a stretch with the same ten
 * players on the floor. Lineups, smaller combinations and on/off are sums of stints, so the filters
 * never need another request.
 */

export type LineupSize = 2 | 3 | 4 | 5;

/** The filters behind the gear. */
export type LineupSettings = {
  excludeGarbage: boolean;
  /** Null scales with the games used, see getMinPossessions. */
  minPossessions: number | null;
  quad: Team.Quad | null;
  site: Team.LineupGameInfo['site'] | null;
};

export type LineupFilters = LineupSettings & {
  size: LineupSize;
  /** The most recent N games only. */
  lastGames: number | null;
};

export const DEFAULT_SETTINGS: LineupSettings = {
  excludeGarbage: true,
  minPossessions: null,
  quad: null,
  site: null,
};

export const DEFAULT_FILTERS: LineupFilters = { ...DEFAULT_SETTINGS, size: 5, lastGames: null };

/** The chosen minimum, or 5 a game between 10 and 25, so a couple of games still fill the table. */
export const getMinPossessions = (filters: LineupFilters, games: number): number => (
  filters.minPossessions ?? Math.min(25, Math.max(10, games * 5))
);

export type LineupTotals = {
  seconds: number;
  possessions: number;
  opponent_possessions: number;
  points: number;
  opponent_points: number;
  games: number;
  counts: GameStint.Counts;
  opponent_counts: GameStint.Counts;
};

export type LineupRow = LineupTotals & {
  key: string;
  player_ids: string[];
};

export type OnOffRow = {
  player_id: string;
  on: LineupTotals;
  off: LineupTotals;
};

const NO_COUNTS: GameStint.Counts = {
  field_goal: 0,
  field_goal_attempts: 0,
  three_point_field_goal: 0,
  three_point_field_goal_attempts: 0,
  free_throw_attempts: 0,
  offensive_rebounds: 0,
  defensive_rebounds: 0,
  turnovers: 0,
  assists: 0,
};

const COUNT_KEYS = Object.keys(NO_COUNTS) as (keyof GameStint.Counts)[];

/** `b` is missing from an api older than the counts. */
const mergeCounts = (a: GameStint.Counts, b: GameStint.Counts | undefined, sign: 1 | -1 = 1): GameStint.Counts => {
  const merged = { ...a };
  for (const key of COUNT_KEYS) {
    merged[key] += sign * (b?.[key] || 0);
  }
  return merged;
};

const empty = (): LineupTotals => ({
  seconds: 0,
  possessions: 0,
  opponent_possessions: 0,
  points: 0,
  opponent_points: 0,
  games: 0,
  counts: NO_COUNTS,
  opponent_counts: NO_COUNTS,
});

/** The games that pass the quad, site and last-N filters. */
export const getGameIds = (data: Exclude<Team.getLineupsResults, { error: string }>, filters: LineupFilters): Set<string> => {
  let game_ids = Object.keys(data.games).filter((game_id) => {
    const game = data.games[game_id];
    return (filters.quad === null || game.quad === filters.quad) && (filters.site === null || game.site === filters.site);
  });

  if (filters.lastGames) {
    game_ids = game_ids.sort((a, b) => (data.games[a].start_date < data.games[b].start_date ? 1 : -1)).slice(0, filters.lastGames);
  }

  return new Set(game_ids);
};

export const getStints = (data: Exclude<Team.getLineupsResults, { error: string }>, filters: LineupFilters): Team.LineupStint[] => {
  const game_ids = getGameIds(data, filters);
  return data.stints.filter((stint) => game_ids.has(stint.game_id) && !(filters.excludeGarbage && stint.garbage_time));
};

const combinations = (ids: string[], size: number): string[][] => {
  if (size === ids.length) {
    return [ids];
  }
  const out: string[][] = [];
  const walk = (start: number, picked: string[]) => {
    if (picked.length === size) {
      out.push(picked);
      return;
    }
    for (let i = start; i < ids.length; i++) {
      walk(i + 1, [...picked, ids[i]]);
    }
  };
  walk(0, []);
  return out;
};

const add = <T extends LineupTotals>(totals: T, unit: Team.LineupStint): T => ({
  ...totals,
  seconds: totals.seconds + unit.end_seconds - unit.start_seconds,
  possessions: totals.possessions + unit.possessions,
  opponent_possessions: totals.opponent_possessions + unit.opponent_possessions,
  points: totals.points + unit.points,
  opponent_points: totals.opponent_points + unit.opponent_points,
  counts: mergeCounts(totals.counts, unit.counts),
  opponent_counts: mergeCounts(totals.opponent_counts, unit.opponent_counts),
});

/** Every combination of `size` players that shared the floor, summed across the stints. */
export const combine = (units: Team.LineupStint[], size: LineupSize): LineupRow[] => {
  const rows: {[key: string]: LineupRow} = {};
  const games: {[key: string]: Set<string>} = {};

  for (const unit of units) {
    for (const player_ids of combinations(unit.player_ids, size)) {
      const key = player_ids.join(',');
      if (!(key in rows)) {
        rows[key] = { key, player_ids, ...empty() };
        games[key] = new Set();
      }
      rows[key] = add(rows[key], unit);
      games[key].add(unit.game_id);
    }
  }

  return Object.values(rows).map((row) => ({ ...row, games: games[row.key].size }));
};

const mergeTotals = (a: LineupTotals, b: LineupTotals, sign: 1 | -1 = 1): LineupTotals => ({
  seconds: a.seconds + sign * b.seconds,
  possessions: a.possessions + sign * b.possessions,
  opponent_possessions: a.opponent_possessions + sign * b.opponent_possessions,
  points: a.points + sign * b.points,
  opponent_points: a.opponent_points + sign * b.opponent_points,
  games: a.games,
  counts: mergeCounts(a.counts, b.counts, sign),
  opponent_counts: mergeCounts(a.opponent_counts, b.opponent_counts, sign),
});

/**
 * Each player's team totals with them on the floor and on the bench. The bench side only counts
 * games they played in, or a missed game would read as the team doing well or badly without them.
 */
export const getOnOff = (units: Team.LineupStint[]): OnOffRow[] => {
  const gameTotals: {[game_id: string]: LineupTotals} = {};
  const on: {[player_id: string]: LineupTotals} = {};
  const games: {[player_id: string]: Set<string>} = {};

  for (const unit of units) {
    gameTotals[unit.game_id] = add(gameTotals[unit.game_id] || empty(), unit);
    for (const player_id of unit.player_ids) {
      if (!(player_id in on)) {
        on[player_id] = empty();
        games[player_id] = new Set();
      }
      on[player_id] = add(on[player_id], unit);
      games[player_id].add(unit.game_id);
    }
  }

  return Object.keys(on).map((player_id) => {
    const playerOn = { ...on[player_id], games: games[player_id].size };
    const played = [...games[player_id]].reduce((totals, game_id) => mergeTotals(totals, gameTotals[game_id]), { ...empty(), games: playerOn.games });
    return { player_id, on: playerOn, off: mergeTotals(played, playerOn, -1) };
  });
};

/** Points per 100 possessions each way. Null with no possessions to divide by. */
export const getRatings = (totals: LineupTotals) => {
  const ortg = totals.possessions ? (totals.points / totals.possessions) * 100 : null;
  const drtg = totals.opponent_possessions ? (totals.opponent_points / totals.opponent_possessions) * 100 : null;
  return { ortg, drtg, net: ortg !== null && drtg !== null ? ortg - drtg : null };
};

/** Possessions per 40 minutes, averaged over the two teams. */
export const getPace = (totals: LineupTotals): number | null => (
  totals.seconds ? ((totals.possessions + totals.opponent_possessions) / 2 / totals.seconds) * 2400 : null
);

export type Factors = {
  efg: number | null;
  turnovers: number | null;
  offensiveRebounds: number | null;
  freeThrows: number | null;
  threes: number | null;
  assists: number | null;
};

const percent = (value: number, of: number) => (of ? (value / of) * 100 : null);

/**
 * One team's shooting, turnover and rebound rates, given the other team's counts. Every rate divides
 * counts by counts, never by possessions, so a game not rebuilt with them yet drops out cleanly.
 */
export const getFactors = (own: GameStint.Counts, other: GameStint.Counts): Factors => ({
  efg: percent(own.field_goal + 0.5 * own.three_point_field_goal, own.field_goal_attempts),
  turnovers: percent(own.turnovers, own.field_goal_attempts + 0.44 * own.free_throw_attempts + own.turnovers),
  offensiveRebounds: percent(own.offensive_rebounds, own.offensive_rebounds + other.defensive_rebounds),
  freeThrows: percent(own.free_throw_attempts, own.field_goal_attempts),
  threes: percent(own.three_point_field_goal_attempts, own.field_goal_attempts),
  assists: percent(own.assists, own.field_goal),
});

/** The raw point margin while on the floor. */
export const getPlusMinus = (totals: LineupTotals) => totals.points - totals.opponent_points;

/** The smaller of the two possession counts, the one a minimum should hold against. */
export const getPossessions = (totals: LineupTotals) => Math.min(totals.possessions, totals.opponent_possessions);
