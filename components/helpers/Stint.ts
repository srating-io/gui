import { GameStint } from '@srating-io/types';

export type StintData = Exclude<GameStint.readGameResults, { error: string }>;

type Side = 'away' | 'home';

/** One stretch of the game, the away row beside its home mirror. */
export type StintPair = {
  index: number;
  away: GameStint.Stint | null;
  home: GameStint.Stint | null;
  /** Players not in the same team's previous stint. */
  entered: { away: Set<string>; home: Set<string> };
  /** Score when the stint ended, summed from stint points. */
  score: { away: number; home: number };
  /** Why this pair looks wrong, empty when it looks right. */
  problems: string[];
};

export type TeamCheck = {
  stints: number;
  starts_at_zero: boolean;
  /** Stints starting after the previous one ended. */
  gaps: number;
  /** Stints starting before the previous one ended. */
  overlaps: number;
  end_seconds: number;
  expected_seconds: number;
  bad_parents: number;
  bad_mirrors: number;
  bad_fives: number;
  points: number;
  final_score: number | null;
  garbage_seconds: number;
  minutes_off: number;
  status: GameStint.Status | null;
};

/** How far a player's stint minutes can drift from the box score before it is flagged. */
export const MINUTES_TOLERANCE = 1;

const same = (a: number, b: number) => Math.abs(a - b) < 0.005;

export const getPlayerIds = (stint: GameStint.Stint): string[] => [
  stint.player_id_1, stint.player_id_2, stint.player_id_3, stint.player_id_4, stint.player_id_5,
];

export const getSeconds = (stint: GameStint.Stint) => stint.end_seconds - stint.start_seconds;

/** The final buzzer from the last period in the rows: 2400, plus 300 per overtime. */
const getGameSeconds = (stints: GameStint.Stint[]) => {
  let overtimes = 0;
  for (const stint of stints) {
    const match = /^(\d*)OT$/.exec(stint.period);
    if (match) {
      overtimes = Math.max(overtimes, match[1] ? +match[1] : 1);
    }
  }
  return 2400 + overtimes * 300;
};

/** Period boundaries in game seconds, for the timeline. */
export const getPeriods = (data: StintData): { label: string; start: number; end: number }[] => {
  const end = getGameSeconds(data.stints);
  const periods = [{ label: '1ST', start: 0, end: 1200 }, { label: '2ND', start: 1200, end: 2400 }];
  for (let start = 2400, n = 1; start < end; start += 300, n++) {
    periods.push({ label: n === 1 ? 'OT' : `${n}OT`, start, end: start + 300 });
  }
  return periods;
};

const bySide = (data: StintData, team_id: string) => data.stints
  .filter((stint) => stint.team_id === team_id)
  .sort((a, b) => a.start_seconds - b.start_seconds);

/** Why a stint and its mirror disagree, empty when they agree. */
const getMirrorProblems = (stint: GameStint.Stint, mirror: GameStint.Stint | undefined): string[] => {
  if (!mirror) {
    return ['no mirror row'];
  }
  const problems: string[] = [];
  if (mirror.opponent_game_stint_id !== stint.game_stint_id) {
    problems.push('mirror links elsewhere');
  }
  if (mirror.team_id === stint.team_id) {
    problems.push('mirror is the same team');
  }
  if (!same(mirror.start_seconds, stint.start_seconds) || !same(mirror.end_seconds, stint.end_seconds)) {
    problems.push('mirror times differ');
  }
  if (mirror.points !== stint.opponent_points || mirror.opponent_points !== stint.points) {
    problems.push('mirror points not swapped');
  }
  if (mirror.possessions !== stint.opponent_possessions || mirror.opponent_possessions !== stint.possessions) {
    problems.push('mirror possessions not swapped');
  }
  if (mirror.garbage_time !== stint.garbage_time) {
    problems.push('mirror garbage flag differs');
  }
  return problems;
};

/** Each team's stint minutes per player beside the box score. */
export const getMinutes = (data: StintData) => {
  const seconds: {[player_id: string]: number} = {};
  for (const stint of data.stints) {
    for (const player_id of getPlayerIds(stint)) {
      seconds[player_id] = (seconds[player_id] || 0) + getSeconds(stint);
    }
  }
  return Object.values(data.players).map((player) => {
    const stint_minutes = (seconds[player.player_id] || 0) / 60;
    return {
      player,
      stint_minutes,
      box_minutes: player.minutes_played,
      diff: player.minutes_played === null ? null : stint_minutes - player.minutes_played,
    };
  }).sort((a, b) => b.stint_minutes - a.stint_minutes || (b.box_minutes || 0) - (a.box_minutes || 0));
};

export const isMinutesOff = (diff: number | null) => diff !== null && Math.abs(diff) > MINUTES_TOLERANCE;

/**
 * The game's stints paired up, away beside home, in game order. Pairs come from the away rows'
 * mirror links; a row nobody links to still gets a pair of its own so it shows up.
 */
export const getPairs = (data: StintData, away_team_id: string, home_team_id: string): StintPair[] => {
  const byId = new Map(data.stints.map((stint) => [stint.game_stint_id, stint]));
  const away = bySide(data, away_team_id);
  const used = new Set<string>();

  const raw: { away: GameStint.Stint | null; home: GameStint.Stint | null }[] = [];
  for (const stint of away) {
    const mirror = byId.get(stint.opponent_game_stint_id);
    const home_stint = mirror && mirror.team_id === home_team_id ? mirror : null;
    used.add(stint.game_stint_id);
    if (home_stint) {
      used.add(home_stint.game_stint_id);
    }
    raw.push({ away: stint, home: home_stint });
  }
  for (const stint of data.stints) {
    if (!used.has(stint.game_stint_id)) {
      raw.push({ away: stint.team_id === away_team_id ? stint : null, home: stint.team_id === away_team_id ? null : stint });
    }
  }
  raw.sort((a, b) => ((a.away || a.home) as GameStint.Stint).start_seconds - ((b.away || b.home) as GameStint.Stint).start_seconds);

  const previous: {[side in Side]: GameStint.Stint | null} = { away: null, home: null };
  const score = { away: 0, home: 0 };

  return raw.map((pair, index) => {
    const entered = { away: new Set<string>(), home: new Set<string>() };
    const problems: string[] = [];

    for (const side of ['away', 'home'] as Side[]) {
      const stint = pair[side];
      if (!stint) {
        problems.push(`no ${side} row`);
        continue;
      }
      const last = previous[side];
      const before = last ? new Set(getPlayerIds(last)) : null;
      for (const player_id of getPlayerIds(stint)) {
        if (before && !before.has(player_id)) {
          entered[side].add(player_id);
        }
      }
      if (new Set(getPlayerIds(stint)).size !== 5) {
        problems.push(`${side} five repeats a player`);
      }
      const expected_start = last ? last.end_seconds : 0;
      if (!same(stint.start_seconds, expected_start)) {
        problems.push(`${side} ${stint.start_seconds > expected_start ? 'gap' : 'overlap'} of ${Math.abs(stint.start_seconds - expected_start).toFixed(2)}s before this stint`);
      }
      if ((last ? last.game_stint_id : null) !== stint.parent_game_stint_id) {
        problems.push(`${side} parent is not the previous stint`);
      }
      score[side] += stint.points;
      previous[side] = stint;
    }

    if (pair.away) {
      problems.push(...getMirrorProblems(pair.away, pair.home || undefined));
    }

    return { index, away: pair.away, home: pair.home, entered, score: { ...score }, problems: [...new Set(problems)] };
  });
};

/** The checks shown above the rows, for one team. */
export const getTeamCheck = (
  data: StintData,
  team_id: string,
  final_score: number | null,
): TeamCheck => {
  const byId = new Map(data.stints.map((stint) => [stint.game_stint_id, stint]));
  const rows = bySide(data, team_id);
  const status = data.statuses.find((row) => row.team_id === team_id) || null;
  const check: TeamCheck = {
    stints: rows.length,
    starts_at_zero: rows.length > 0 && same(rows[0].start_seconds, 0),
    gaps: 0,
    overlaps: 0,
    end_seconds: rows.length ? rows[rows.length - 1].end_seconds : 0,
    expected_seconds: status && status.seconds_expected ? status.seconds_expected : getGameSeconds(data.stints),
    bad_parents: 0,
    bad_mirrors: 0,
    bad_fives: 0,
    points: 0,
    final_score,
    garbage_seconds: 0,
    minutes_off: getMinutes(data).filter((row) => row.player.team_id === team_id && isMinutesOff(row.diff)).length,
    status,
  };

  rows.forEach((stint, i) => {
    const last = i > 0 ? rows[i - 1] : null;
    if (last && stint.start_seconds > last.end_seconds + 0.005) {
      check.gaps++;
    }
    if (last && stint.start_seconds < last.end_seconds - 0.005) {
      check.overlaps++;
    }
    if ((last ? last.game_stint_id : null) !== stint.parent_game_stint_id) {
      check.bad_parents++;
    }
    if (getMirrorProblems(stint, byId.get(stint.opponent_game_stint_id)).length) {
      check.bad_mirrors++;
    }
    if (new Set(getPlayerIds(stint)).size !== 5) {
      check.bad_fives++;
    }
    check.points += stint.points;
    if (stint.garbage_time) {
      check.garbage_seconds += getSeconds(stint);
    }
  });

  return check;
};

const GOLDEN_ANGLE = 137.508;
const START_HUE: {[side in Side]: number} = { away: 210, home: 30 };

/**
 * A color per five, handed out per team in the order fives first take the floor, so a sub always
 * changes the color. Hashing the lineup key put different fives a few degrees apart.
 */
export const getLineupColors = (pairs: StintPair[], dark: boolean): Map<string, string> => {
  const colors = new Map<string, string>();
  for (const side of ['away', 'home'] as Side[]) {
    let count = 0;
    for (const pair of pairs) {
      const stint = pair[side];
      if (!stint || colors.has(stint.lineup_key)) {
        continue;
      }
      // Golden-angle hues sit close only for indexes 13+ apart; the lightness step splits those
      const hue = Math.round((START_HUE[side] + count * GOLDEN_ANGLE) % 360);
      const lightness = (dark ? 50 : 38) + (count % 3) * 8;
      colors.set(stint.lineup_key, `hsl(${hue}, 60%, ${lightness}%)`);
      count++;
    }
  }
  return colors;
};

/** Seconds as M:SS; a broken row can be negative. */
export const formatLength = (seconds: number) => {
  const whole = Math.abs(Math.round(seconds));
  return `${seconds < 0 ? '-' : ''}${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

/**
 * Why a team's rows did not come out complete, in the scraper's own terms (processNCAALineups
 * build_lineups). Empty when the team is complete.
 */
export const getIncompleteReasons = (status: GameStint.Status | null): string[] => {
  if (!status) {
    return ['no status row'];
  }
  if (status.complete) {
    return [];
  }
  if (!status.seconds_expected) {
    return ['no usable play-by-play on the official page'];
  }
  const reasons: string[] = [];
  if (!status.score_matched) {
    reasons.push('the scoring plays do not add up to the final score');
  }
  // the scraper's bar is the whole game, and seconds_five is stored rounded down
  if (status.seconds_five < status.seconds_expected) {
    reasons.push(`five players on the floor for ${status.seconds_five} of ${status.seconds_expected} seconds`);
  }
  if (status.inferred_players > 1) {
    reasons.push(`${status.inferred_players} starters had to be inferred`);
  }
  if (status.unmatched_players > 0) {
    reasons.push(`${status.unmatched_players} name${status.unmatched_players === 1 ? '' : 's'} on the page not matched to the box score`);
  }
  return reasons;
};
