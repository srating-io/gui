import type { Team } from '@srating-io/types';

/**
 * Wording for the scouting report (team.getScoutingReport): the keys to a team's wins, the factor
 * rows for its games against teams like the other side, and the edges read off league ranks.
 */

const pct = (value: number) => `${(value * 100).toFixed(1)}%`;
const count = (value: number) => String(Math.round(value));
const fixed = (value: number) => value.toFixed(1);

/**
 * Each key metric's two sides, finishing "{record} when {team} ..." for the side at or past the
 * threshold (`above`) and the side short of it (`below`).
 */
export const KEY_PHRASES: {[metric: string]: { above: (t: number) => string; below: (t: number) => string }} = {
  efg: { above: (t) => `shoots an eFG% of ${pct(t)} or better`, below: (t) => `shoots an eFG% under ${pct(t)}` },
  three_made: { above: (t) => `makes ${count(t)} or more threes`, below: (t) => `makes fewer than ${count(t)} threes` },
  three_pct: { above: (t) => `shoots ${pct(t)} or better from three`, below: (t) => `shoots under ${pct(t)} from three` },
  tov_pct: { above: (t) => `turns it over on ${pct(t)} or more of possessions`, below: (t) => `turns it over on less than ${pct(t)} of possessions` },
  orb_pct: { above: (t) => `rebounds ${pct(t)} or more of its misses`, below: (t) => `rebounds less than ${pct(t)} of its misses` },
  ftr: { above: (t) => `gets to the line at a ${pct(t)} FT rate or better`, below: (t) => `gets to the line at under a ${pct(t)} FT rate` },
  opp_efg: { above: (t) => `allows an eFG% of ${pct(t)} or more`, below: (t) => `holds opponents under a ${pct(t)} eFG%` },
  opp_three_made: { above: (t) => `allows ${count(t)} or more threes`, below: (t) => `allows fewer than ${count(t)} threes` },
  opp_tov_pct: { above: (t) => `forces turnovers on ${pct(t)} or more of possessions`, below: (t) => `forces turnovers on less than ${pct(t)} of possessions` },
  drb_pct: { above: (t) => `rebounds ${pct(t)} or more of opponent misses`, below: (t) => `rebounds less than ${pct(t)} of opponent misses` },
  opp_ftr: { above: (t) => `allows a ${pct(t)} FT rate or more`, below: (t) => `holds opponents under a ${pct(t)} FT rate` },
  possessions: { above: (t) => `plays ${fixed(t)} or more possessions`, below: (t) => `plays fewer than ${fixed(t)} possessions` },
};

export const getKeyPhrase = (key: Team.ScoutKey): string => {
  const phrases = KEY_PHRASES[key.metric];
  if (!phrases) {
    return key.metric;
  }
  return key.below ? phrases.below(key.threshold) : phrases.above(key.threshold);
};

export type FactorRow = {
  id: string;
  label: string;
  format: (value: number) => string;
  /** Which way is better for the team, to color the change against its season. */
  better: 'higher' | 'lower' | null;
};

export const FACTOR_ROWS: FactorRow[] = [
  { id: 'ppp', label: 'Points per possession', format: (value) => value.toFixed(2), better: 'higher' },
  { id: 'opp_ppp', label: 'Points allowed per possession', format: (value) => value.toFixed(2), better: 'lower' },
  { id: 'efg', label: 'eFG%', format: pct, better: 'higher' },
  { id: 'tov_pct', label: 'Turnover %', format: pct, better: 'lower' },
  { id: 'orb_pct', label: 'Off. rebound %', format: pct, better: 'higher' },
  { id: 'ftr', label: 'FT rate', format: pct, better: 'higher' },
  { id: 'opp_efg', label: 'Opp. eFG%', format: pct, better: 'lower' },
  { id: 'opp_tov_pct', label: 'Forced TO %', format: pct, better: 'higher' },
  { id: 'drb_pct', label: 'Def. rebound %', format: pct, better: 'higher' },
  { id: 'opp_ftr', label: 'Opp. FT rate', format: pct, better: 'lower' },
  { id: 'possessions', label: 'Possessions', format: fixed, better: null },
];

/** One factor seen from both ends: how a team does it on offense, and what it allows on defense. */
const MATCHUPS: { offense: string; defense: string; what: string }[] = [
  { offense: 'efg', defense: 'opp_efg', what: 'shooting' },
  { offense: 'three_pct', defense: 'opp_three_pct', what: '3-point shooting' },
  { offense: 'two_pct', defense: 'opp_two_pct', what: 'finishing inside' },
  { offense: 'tov_pct', defense: 'opp_tov_pct', what: 'ball security' },
  { offense: 'orb_pct', defense: 'drb_pct', what: 'offensive rebounding' },
  { offense: 'ftr', defense: 'opp_ftr', what: 'getting to the line' },
];

export type ScoutEdge = {
  key: string;
  /** Rank places between the two sides; positive favors us. */
  gap: number;
  text: string;
};

// a gap smaller than this is noise between two ordinary teams
const MIN_GAP = 40;

/**
 * Where the two teams' strengths meet the other's weaknesses: each factor on our offense against
 * their defense, and on their offense against ours. The biggest gaps either way, three each.
 */
export const getEdges = (
  us: Team.TeamScout,
  them: Team.TeamScout,
  usName: string,
  themName: string,
): { advantages: ScoutEdge[]; concerns: ScoutEdge[] } => {
  const edges: ScoutEdge[] = [];
  const rank = (scout: Team.TeamScout, id: string) => scout.metrics[`${id}_rank`];

  for (const matchup of MATCHUPS) {
    const ourOffense = rank(us, matchup.offense);
    const theirDefense = rank(them, matchup.defense);

    if (ourOffense && theirDefense) {
      const gap = theirDefense - ourOffense;
      edges.push({
        key: `us-${matchup.offense}`,
        gap,
        text: gap > 0 ?
          `${usName}'s ${matchup.what} (#${ourOffense}) against a ${themName} defense ranked #${theirDefense} at stopping it` :
          `${themName}'s defense (#${theirDefense}) takes away ${matchup.what}, where ${usName} ranks #${ourOffense}`,
      });
    }

    const theirOffense = rank(them, matchup.offense);
    const ourDefense = rank(us, matchup.defense);

    if (theirOffense && ourDefense) {
      const gap = theirOffense - ourDefense;
      edges.push({
        key: `them-${matchup.offense}`,
        gap,
        text: gap > 0 ?
          `${usName}'s defense (#${ourDefense}) against ${themName}'s ${matchup.what} (#${theirOffense})` :
          `${themName}'s ${matchup.what} (#${theirOffense}) against a ${usName} defense ranked #${ourDefense} at stopping it`,
      });
    }
  }

  return {
    advantages: edges.filter((edge) => edge.gap >= MIN_GAP).sort((a, b) => b.gap - a.gap).slice(0, 3),
    concerns: edges.filter((edge) => edge.gap <= -MIN_GAP).sort((a, b) => a.gap - b.gap).slice(0, 3),
  };
};
