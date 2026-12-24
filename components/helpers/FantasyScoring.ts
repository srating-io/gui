import { TERMINOLOGY_ID } from '@srating-io/common';
import { Basketball, Fantasy, General } from '@srating-io/types';
import { getEasternDate } from '@/components/helpers/FantasySlate';

/**
 * Roto scores an entry by comparing it with the rest of the league, so a single player in a
 * single game has no score of their own. Callers hide the column rather than show a zero.
 */
export const isRotoScoring = (draft_scoring_terminology_id: string | null): boolean => {
  return draft_scoring_terminology_id === TERMINOLOGY_ID.DRAFT_SCORING.ROTO;
};

/**
 * What one game was worth to an entry. The season totals come down already scored, but a per
 * game figure does not, so it is worked out here from the same formulas the writer uses.
 * Efficiency is summed game by game too, so these add up to the standings.
 */
export const getBoxscoreScore = (
  boxscore: Basketball.PlayerBoxscore,
  draft_scoring_terminology_id: string | null,
): number | null => {
  if (!boxscore) {
    return null;
  }

  const points = +(boxscore.points || 0);
  const rebounds = +(boxscore.total_rebounds || 0);
  const assists = +(boxscore.assists || 0);
  const steals = +(boxscore.steals || 0);
  const blocks = +(boxscore.blocks || 0);
  const turnovers = +(boxscore.turnovers || 0);

  if (draft_scoring_terminology_id === TERMINOLOGY_ID.DRAFT_SCORING.FANTASY_POINTS) {
    return +(points + (rebounds * 1.2) + (assists * 1.5) + (steals * 3) + (blocks * 3) - turnovers).toFixed(1);
  }

  if (draft_scoring_terminology_id === TERMINOLOGY_ID.DRAFT_SCORING.EFFICIENCY_RATING) {
    const missed_field_goals = +(boxscore.field_goal_attempts || 0) - +(boxscore.field_goal || 0);
    const missed_free_throws = +(boxscore.free_throw_attempts || 0) - +(boxscore.free_throws || 0);

    return +(points + rebounds + assists + steals + blocks - missed_field_goals - missed_free_throws - turnovers).toFixed(1);
  }

  return null;
};


/** A UTC DATETIME off the wire: ISO with a Z, or a bare 'Y-m-d H:i:s' that is also UTC. */
export const toMs = (value: string | Date | null | undefined): number | null => {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value.getTime();
  }

  let iso = value;

  if (/^\d{4}-\d\d-\d\d$/.test(value)) {
    iso = `${value}T00:00:00Z`;
  } else if (!/([zZ]|[+-]\d\d:?\d\d)$/.test(value)) {
    iso = `${value.replace(' ', 'T')}Z`;
  }

  const ms = Date.parse(iso);

  return isNaN(ms) ? null : ms;
};

const getGameMs = (game: General.Game): number | null => {
  return +(game.start_timestamp || 0) > 0 ? +game.start_timestamp * 1000 : toMs(game.start_datetime);
};

/** Whether a roster row has been dropped or traded away. Its points up to then stay with the entry. */
export const isReleased = (fantasy_entry_player: Fantasy.FantasyEntryPlayer): boolean => {
  return !!fantasy_entry_player.released_datetime;
};

/**
 * Whether a game counts for this roster row: it tipped off after the player joined (the league
 * start for a drafted player) and before he left. The same rule as the standings writer, in
 * sports-scraper's processors/ranking/fantasyDraftPoints.ts.
 */
export const isOnRoster = (
  fantasy_entry_player: Fantasy.FantasyEntryPlayer,
  fantasy_group: Fantasy.FantasyGroup,
  game: General.Game,
): boolean => {
  const game_ms = getGameMs(game);

  if (game_ms === null) {
    return false;
  }

  const from_ms = toMs(fantasy_entry_player.acquired_datetime) ?? toMs(fantasy_group.start_date);
  const until_ms = toMs(fantasy_entry_player.released_datetime);
  const league_end_ms = toMs(fantasy_group.end_date);

  if (from_ms !== null && game_ms < from_ms) {
    return false;
  }

  if (league_end_ms !== null && game_ms > league_end_ms) {
    return false;
  }

  return until_ms === null || game_ms < until_ms;
};


/** The stats roto ranks on, in the order the explainer lists them. */
export const ROTO_KEYS = ['points', 'total_rebounds', 'assists', 'steals', 'blocks', 'three_point_field_goal', 'turnovers'] as const;

export type DailyPlayerLine = {
  fantasy_entry_player_id: string;
  player_id: string;
  game_id: string;
  boxscore: Basketball.PlayerBoxscore;
  /** null under roto, where a single line has no score of its own */
  score: number | null;
};

export type DailyPoints = {
  /** the Eastern date, which is the day a standings row is for */
  date: string;
  /** null under roto */
  total: number | null;
  roto: { [key in typeof ROTO_KEYS[number]]: number };
  lines: DailyPlayerLine[];
};

/**
 * What an entry earned each day, newest first: every boxscore its roster rows held the player
 * for at tip-off, grouped by Eastern date. Summed over the days, it is the standings total.
 */
export const getDailyPoints = (
  {
    fantasy_entry,
    fantasy_group,
    fantasy_entry_players,
    player_team_seasons,
    games,
    player_boxscores,
  }:
  {
    fantasy_entry: Fantasy.FantasyEntry;
    fantasy_group: Fantasy.FantasyGroup;
    fantasy_entry_players: Fantasy.FantasyEntryPlayers;
    player_team_seasons: General.PlayerTeamSeasons;
    games: General.Games;
    player_boxscores: Basketball.PlayerBoxscores | null | undefined;
  },
): DailyPoints[] => {
  const player_id_x_rows: { [player_id: string]: Fantasy.FantasyEntryPlayer[] } = {};

  for (const fantasy_entry_player_id in fantasy_entry_players) {
    const row = fantasy_entry_players[fantasy_entry_player_id];
    const player_team_season = player_team_seasons[row.player_team_season_id];

    if (row.fantasy_entry_id !== fantasy_entry.fantasy_entry_id || !player_team_season) {
      continue;
    }

    if (!(player_team_season.player_id in player_id_x_rows)) {
      player_id_x_rows[player_team_season.player_id] = [];
    }

    player_id_x_rows[player_team_season.player_id].push(row);
  }

  const date_x_day: { [date: string]: DailyPoints } = {};
  const scoring = fantasy_group.draft_scoring_terminology_id;
  const isRoto = isRotoScoring(scoring);

  const boxscores = player_boxscores || {};

  for (const player_boxscore_id in boxscores) {
    const boxscore = boxscores[player_boxscore_id];
    const game = games[boxscore.game_id];

    if (!game || !(boxscore.player_id in player_id_x_rows)) {
      continue;
    }

    const holder = player_id_x_rows[boxscore.player_id].find((row) => isOnRoster(row, fantasy_group, game));

    if (!holder) {
      continue;
    }

    const date = getEasternDate(game.start_datetime) || game.start_date;

    if (!(date in date_x_day)) {
      date_x_day[date] = {
        date,
        total: isRoto ? null : 0,
        roto: Object.fromEntries(ROTO_KEYS.map((key) => [key, 0])) as DailyPoints['roto'],
        lines: [],
      };
    }

    const day = date_x_day[date];
    const score = isRoto ? null : getBoxscoreScore(boxscore, scoring);

    if (score !== null && day.total !== null) {
      day.total = +(day.total + score).toFixed(1);
    }

    for (const key of ROTO_KEYS) {
      day.roto[key] += +(boxscore[key] || 0);
    }

    day.lines.push({
      fantasy_entry_player_id: holder.fantasy_entry_player_id,
      player_id: boxscore.player_id,
      game_id: boxscore.game_id,
      boxscore,
      score,
    });
  }

  for (const date in date_x_day) {
    date_x_day[date].lines.sort((a, b) => (b.score ?? +(b.boxscore.points || 0)) - (a.score ?? +(a.boxscore.points || 0)));
  }

  return Object.values(date_x_day).sort((a, b) => (a.date < b.date ? 1 : -1));
};


const DAY_MS = 24 * 60 * 60 * 1000;

const shiftDay = (date: string, days: number): string => {
  return new Date((toMs(date) as number) + (days * DAY_MS)).toISOString().slice(0, 10);
};

/**
 * The last day of games a standings row holds. The writer runs at 6am Eastern and stamps the row
 * with that morning, so its points are through the day before.
 */
export const getRankedDay = (date_of_rank: string): string => {
  const ms = toMs(date_of_rank);

  return ms === null ? date_of_rank : shiftDay(new Date(ms).toISOString().slice(0, 10), -1);
};

export type FormDay = {
  /** the Eastern date */
  date: string;
  /** null when nobody on the roster played, or under roto when there is no change to measure */
  gained: number | null;
  /** the running total through this day, null before the first roto standings row */
  total: number | null;
  /** null until the standings have run */
  rank: number | null;
  /** places climbed that day, negative for a fall */
  move: number;
};

/**
 * What an entry earned on each of its last `length` finished days, oldest first. Points come from
 * the boxscores, so they match the by day tab whenever the standings ran or were corrected; only
 * rank, and all of roto, is read off the standings rows.
 */
export const getRecentForm = (
  {
    daily_points,
    fantasy_group,
    fantasy_rankings,
    length,
    now = new Date(),
  }:
  {
    daily_points: DailyPoints[];
    fantasy_group: Fantasy.FantasyGroup;
    /** this entry's own rows, in any order */
    fantasy_rankings: Fantasy.FantasyRanking[];
    length: number;
    now?: Date;
  },
): FormDay[] => {
  // today is still being played, and the standings do not count it yet
  const yesterday = shiftDay(getEasternDate(now.toISOString()) as string, -1);
  const league_start = getEasternDate(fantasy_group.start_date);
  const league_end = getEasternDate(fantasy_group.end_date);

  const last = league_end && league_end < yesterday ? league_end : yesterday;
  const window_start = shiftDay(last, 1 - length);
  const first = league_start && league_start > window_start ? league_start : window_start;

  const isRoto = isRotoScoring(fantasy_group.draft_scoring_terminology_id);

  const date_x_points: { [date: string]: number } = {};
  let total: number | null = isRoto ? null : 0;

  for (const day of daily_points) {
    if (day.total === null) {
      continue;
    }

    date_x_points[day.date] = day.total;

    if (day.date < first) {
      total = (total || 0) + day.total;
    }
  }

  const date_x_ranking: { [date: string]: Fantasy.FantasyRanking } = {};
  let previous: Fantasy.FantasyRanking | null = null;

  for (const row of fantasy_rankings) {
    const date = getRankedDay(row.date_of_rank);

    date_x_ranking[date] = row;

    if (date < first && (!previous || date > getRankedDay(previous.date_of_rank))) {
      previous = row;
    }
  }

  if (isRoto && previous) {
    total = +(previous.points || 0);
  }

  const days: FormDay[] = [];

  for (let date = first; date <= last; date = shiftDay(date, 1)) {
    // no row means the standings did not run, so the last known rank still stands
    const ranking: Fantasy.FantasyRanking | null = date_x_ranking[date] || null;
    let gained: number | null = null;

    if (isRoto) {
      if (ranking) {
        const points = +(ranking.points || 0);

        gained = total === null ? null : +(points - total).toFixed(1);
        total = points;
      }
    } else if (date in date_x_points) {
      gained = date_x_points[date];
      total = +((total || 0) + gained).toFixed(1);
    }

    const rank = +((ranking || previous)?.rank || 0) || null;
    const previous_rank = +(previous?.rank || 0);

    days.push({
      date,
      gained,
      total: total === null ? null : +total.toFixed(1),
      rank,
      move: rank && previous_rank ? previous_rank - rank : 0,
    });

    previous = ranking || previous;
  }

  return days;
};
