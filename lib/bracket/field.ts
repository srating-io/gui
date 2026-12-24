import type { Bid, BracketCandidate, BracketGame, ProjectedTeam, Projection, Resume } from './types';
import type { BracketSeason } from './seasons';
import { getAutoBids } from './autoBids';
import { getResumes } from './resume';

/**
 * How much of a team's score is our rank, the rest is its wins above bubble. Replaying 2023-2026, an
 * even blend missed 14 teams of the real fields and rank alone missed 21.
 */
export const RANK_WEIGHT = 0.5;

/** Teams listed past the last one in: first four out, next four out. */
const NUMBER_OUT = 8;

/** One of the 64 places in the bracket, held by two teams when they meet in a play-in. */
type Slot = {
  teams: ProjectedTeam[];
  seed: number;
  /** the better team's place on the seed list */
  overall_seed: number;
};

/** Seeds that share a first and second round site, in bracket order: the first two meet in the sweet 16 */
const PODS = [[1, 16, 8, 9], [5, 12, 4, 13], [6, 11, 3, 14], [7, 10, 2, 15]];

const seed_x_pod: { [seed: number]: number } = {};
PODS.forEach((seeds, pod) => seeds.forEach((seed) => { seed_x_pod[seed] = pod; }));

/** The round two seeds in the same region would meet: 1 is the round of 64, 4 the elite 8. */
export const getMeetingRound = (seed_a: number, seed_b: number): number => {
  if (seed_a + seed_b === 17) {
    return 1;
  }

  const pod_a = seed_x_pod[seed_a];
  const pod_b = seed_x_pod[seed_b];

  if (pod_a === pod_b) {
    return 2;
  }

  return Math.floor(pod_a / 2) === Math.floor(pod_b / 2) ? 3 : 4;
};

const key = (a: string, b: string) => (a < b ? `${a}_${b}` : `${b}_${a}`);

/** How often each two teams have played, on games already final. */
const getMeetings = (games: BracketGame[]) => {
  const meetings: { [pair: string]: number } = {};

  for (const game of games) {
    if (game.status === 'final') {
      const pair = key(game.home_team_id, game.away_team_id);
      meetings[pair] = (meetings[pair] || 0) + 1;
    }
  }

  return meetings;
};

type Context = {
  meetings: { [pair: string]: number };
  conference_id_x_count: { [conference_id: string]: number };
  conference_id_x_protected: { [conference_id: string]: string[] };
};

// how much worse breaking each principle is than the next, so a soft one never costs a hard one
const COST = { hard: 1000, relaxed: 50, rematch: 10, balance: 2, curve: 0.1 };

/** 3 meetings: not before the elite 8. 2: not before the sweet 16. Otherwise not in the first round. */
const getEarliestRound = (met: number): number => {
  if (met >= 3) {
    return 4;
  }

  return met === 2 ? 3 : 2;
};

/** What it costs to have these two places in the same region. */
const getPairCost = (a: Slot, b: Slot, context: Context): number => {
  const round = getMeetingRound(a.seed, b.seed);
  let cost = 0;

  for (const team_a of a.teams) {
    for (const team_b of b.teams) {
      const met = context.meetings[key(team_a.team_id, team_b.team_id)] || 0;

      if (!team_a.conference_id || team_a.conference_id !== team_b.conference_id) {
        cost += met && round === 1 ? COST.rematch : 0;
        continue;
      }

      const conference_id = team_a.conference_id;
      const protectedTeams = context.conference_id_x_protected[conference_id] || [];

      // the first four of a conference on the top four lines each get their own region
      if (protectedTeams.length <= 4 ?
        protectedTeams.includes(team_a.team_id) && protectedTeams.includes(team_b.team_id) :
        protectedTeams.indexOf(team_a.team_id) > -1 && protectedTeams.indexOf(team_a.team_id) < 4 &&
        protectedTeams.indexOf(team_b.team_id) > -1 && protectedTeams.indexOf(team_b.team_id) < 4
      ) {
        cost += protectedTeams.length <= 4 ? COST.hard : COST.relaxed;
      }

      if (round < getEarliestRound(met)) {
        cost += round > 1 && context.conference_id_x_count[conference_id] >= 9 ? COST.relaxed : COST.hard;
      }
    }
  }

  return cost;
};

const permutations = [0, 1, 2, 3].flatMap((a) => [0, 1, 2, 3].flatMap((b) => [0, 1, 2, 3].flatMap((c) => [0, 1, 2, 3].map((d) => [a, b, c, d]))))
  .filter((row) => new Set(row).size === 4);

const BEAM = 40;

type Layout = { regions: Slot[][]; cost: number };

/**
 * Put the 16 lines into the 4 regions, a line at a time. A few of the best layouts are carried
 * between lines, so a choice that boxes in a later line can be undone.
 */
const placeLines = (slots: Slot[], context: Context): Layout => {
  let layouts: Layout[] = [{ regions: [[], [], [], []], cost: 0 }];

  for (let seed = 1; seed <= 16; seed++) {
    const line = slots.filter((slot) => slot.seed === seed).sort((a, b) => a.overall_seed - b.overall_seed);
    const next: Layout[] = [];

    for (const layout of layouts) {
      const costs = line.map((slot) => layout.regions.map((region) => region.reduce((sum, other) => sum + getPairCost(slot, other, context), 0)));

      // the four top seeds define the regions, nothing to choose
      for (const order of seed === 1 ? [[0, 1, 2, 3]] : permutations) {
        let cost = layout.cost;

        order.forEach((region, i) => {
          // down and back up, so the best 1 seed gets the weakest 2
          const curve = seed % 2 === 0 ? 3 - i : i;
          cost += costs[i][region] + COST.curve * Math.abs(region - curve);
        });

        const regions = layout.regions.map((region, i) => [...region, line[order.indexOf(i)]]);

        if (seed === 4) {
          const totals = regions.map((region) => region.reduce((sum, slot) => sum + slot.overall_seed, 0));
          cost += COST.balance * Math.max(0, Math.max(...totals) - Math.min(...totals) - 6);
        }

        next.push({ regions, cost });
      }
    }

    layouts = next.sort((a, b) => a.cost - b.cost).slice(0, BEAM);
  }

  return layouts[0];
};

/** Swap the seeds of two places a line apart. */
const swapSlots = (slots: Slot[], a: Slot, b: Slot) => slots.map((slot) => {
  if (slot === a) {
    return { ...slot, seed: b.seed };
  }
  return slot === b ? { ...slot, seed: a.seed } : slot;
});

const getClashes = (layout: Layout, context: Context) => layout.regions.flatMap((region) => region.flatMap((a, i) => region.slice(i + 1)
  .filter((b) => getPairCost(a, b, context) >= COST.hard)
  .map((b) => [a, b])));

/**
 * Place the field, moving a team up or down one line when no layout of the true lines works.
 */
const place = (slots: Slot[], context: Context): { layout: Layout; relaxed: string[] } => {
  let current = slots;
  let layout = placeLines(current, context);
  const moved = new Set<number>();

  for (let i = 0; i < 4; i++) {
    const clashes = getClashes(layout, context);

    if (!clashes.length) {
      break;
    }

    let best: { slots: Slot[]; layout: Layout; seeds: number[] } | null = null;

    for (const slot of new Set(clashes.flat())) {
      // a protected top four line is never the one to give way, nor a team already moved
      if (slot.seed <= 4 || moved.has(slot.overall_seed)) {
        continue;
      }

      for (const other of current) {
        if (Math.abs(other.seed - slot.seed) !== 1 || other.seed <= 4 || moved.has(other.overall_seed)) {
          continue;
        }

        const swapped = swapSlots(current, slot, other);
        const candidate = placeLines(swapped, context);

        if (candidate.cost < (best ? best.layout.cost : layout.cost)) {
          best = { slots: swapped, layout: candidate, seeds: [slot.overall_seed, other.overall_seed] };
        }
      }
    }

    if (!best) {
      break;
    }

    best.seeds.forEach((seed) => moved.add(seed));
    current = best.slots;
    layout = best.layout;
  }

  return {
    layout,
    relaxed: getClashes(layout, context).map(([a, b]) => `${a.teams.map((team) => team.team_id).join('/')} and ${b.teams.map((team) => team.team_id).join('/')}`),
  };
};

/**
 * Pair teams for the play-ins, last against second to last and so on, trading partners with a
 * neighboring game when two would be a conference game or a rematch.
 */
const getPlayIns = (teams: ProjectedTeam[], context: Context): ProjectedTeam[][] => {
  const pairs: ProjectedTeam[][] = [];

  for (let i = 0; i + 1 < teams.length; i += 2) {
    pairs.push([teams[i], teams[i + 1]]);
  }

  const clash = ([a, b]: ProjectedTeam[]) => (
    (!!a.conference_id && a.conference_id === b.conference_id) ||
    !!context.meetings[key(a.team_id, b.team_id)]
  );

  pairs.forEach((pair, i) => {
    if (!clash(pair)) {
      return;
    }

    for (const j of [i + 1, i - 1, i + 2, i - 2]) {
      const other = pairs[j];

      if (other) {
        const mine = [pair[0], other[1]];
        const theirs = [other[0], pair[1]];

        if (!clash(mine) && !clash(theirs)) {
          pairs[i] = mine;
          pairs[j] = theirs;
          return;
        }
      }
    }
  });

  return pairs;
};

/**
 * Every team in order of how the field is chosen and seeded: a blend of where we rank a team and
 * where its wins above bubble rank.
 */
const sortByScore = (candidates: BracketCandidate[], resumes: { [team_id: string]: Resume }, rank_weight: number) => {
  const team_id_x_wab_rank: { [team_id: string]: number } = {};

  [...candidates]
    .sort((a, b) => resumes[b.team_id].wab - resumes[a.team_id].wab)
    .forEach((row, i) => { team_id_x_wab_rank[row.team_id] = i + 1; });

  const score = (row: BracketCandidate) => rank_weight * row.rank + (1 - rank_weight) * team_id_x_wab_rank[row.team_id];

  return [...candidates].sort((a, b) => score(a) - score(b) || a.rank - b.rank);
};

/**
 * The field if the season ended on `date`: automatic bids, at-large bids, seeds and regions.
 */
export const getProjection = (
  { candidates, games, season, date, rank_weight = RANK_WEIGHT }:
  { candidates: BracketCandidate[]; games: BracketGame[]; season: BracketSeason; date: string; rank_weight?: number; },
): Projection => {
  const { conference_id_x_team_id, records } = getAutoBids({ candidates, games, season, date });
  const resumes = getResumes(candidates, games);
  const auto = new Set(Object.values(conference_id_x_team_id));
  const barred = new Set(season.barred_team_ids);

  const eligible = sortByScore(candidates, resumes, rank_weight).filter((row) => !barred.has(row.team_id));
  const at_large = new Set(eligible.filter((row) => !auto.has(row.team_id)).slice(0, season.at_large).map((row) => row.team_id));

  const getBid = (team_id: string): Bid => {
    if (auto.has(team_id)) {
      return 'auto';
    }

    return at_large.has(team_id) ? 'at_large' : 'out';
  };

  const toTeam = (row: BracketCandidate, overall_seed: number): ProjectedTeam => ({
    team_id: row.team_id,
    conference_id: row.conference_id,
    rank: row.rank,
    bid: getBid(row.team_id),
    overall_seed,
    seed: null,
    region: null,
    is_play_in: false,
    resume: { ...resumes[row.team_id], conference_record: records[row.team_id] },
  });

  const field = eligible.filter((row) => auto.has(row.team_id) || at_large.has(row.team_id)).map((row, i) => toTeam(row, i + 1));
  const out = eligible.filter((row) => !auto.has(row.team_id) && !at_large.has(row.team_id)).slice(0, NUMBER_OUT).map((row, i) => toTeam(row, field.length + i + 1));

  const context: Context = { meetings: getMeetings(games), conference_id_x_count: {}, conference_id_x_protected: {} };

  for (const team of field) {
    if (team.conference_id) {
      context.conference_id_x_count[team.conference_id] = (context.conference_id_x_count[team.conference_id] || 0) + 1;

      if (team.overall_seed <= 16) {
        (context.conference_id_x_protected[team.conference_id] ||= []).push(team.team_id);
      }
    }
  }

  const play_in_at_large = field.filter((row) => row.bid === 'at_large').slice(-season.play_in_at_large);
  const play_in_auto = field.filter((row) => row.bid === 'auto').slice(-season.play_in_auto);
  const play_in = new Set([...play_in_at_large, ...play_in_auto]);

  const slots: Slot[] = [
    ...field.filter((row) => !play_in.has(row)).map((row) => [row]),
    ...getPlayIns(play_in_at_large, context),
    ...getPlayIns(play_in_auto, context),
  ]
    .map((teams) => ({ teams, seed: 0, overall_seed: Math.min(...teams.map((row) => row.overall_seed)) }))
    .sort((a, b) => a.overall_seed - b.overall_seed)
    .map((slot, i) => ({ ...slot, seed: Math.floor(i / 4) + 1 }));

  const { layout, relaxed } = place(slots, context);

  layout.regions.forEach((region, i) => {
    for (const slot of region) {
      for (const team of slot.teams) {
        team.seed = slot.seed;
        team.region = season.regions[i];
        team.is_play_in = slot.teams.length > 1;
      }
    }
  });

  return { field, out, regions: season.regions, relaxed };
};
