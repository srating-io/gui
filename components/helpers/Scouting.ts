import type { Team } from '@srating-io/types';

/**
 * Labels and formats for the scouting report's metrics, and the edges read off them. The api
 * (team.getScoutingReport) computes and ranks every metric; a rank of 1 is always the better side,
 * or the most of something that has no better side.
 */

export type ScoutMetricMeta = {
  id: string;
  label: string;
  tooltip: string;
  sort?: 'higher' | 'lower';
  format: (value: number) => string;
};

const pct = (value: number) => `${(value * 100).toFixed(1)}%`;
const fixed = (value: number) => value.toFixed(1);

// weighted_height_average is in inches
const inches = (value: number) => `${Math.floor(value / 12)}'${(value % 12).toFixed(1)}"`;

const meta = (id: string, label: string, tooltip: string, sort: 'higher' | 'lower' | undefined, format: (value: number) => string): ScoutMetricMeta => ({
  id, label, tooltip, sort, format,
});

export const OFFENSE: ScoutMetricMeta[] = [
  meta('efg', 'eFG%', 'Effective field goal %, a three worth 1.5 twos', 'higher', pct),
  meta('tov_pct', 'Turnover %', 'Turnovers per possession', 'lower', pct),
  meta('orb_pct', 'Off. rebound %', 'Share of their own misses they rebound', 'higher', pct),
  meta('ftr', 'FT rate', 'Free throw attempts per field goal attempt', 'higher', pct),
];

export const DEFENSE: ScoutMetricMeta[] = [
  meta('opp_efg', 'Opp. eFG%', 'Effective field goal % allowed', 'lower', pct),
  meta('opp_tov_pct', 'Forced TO %', 'Opponent turnovers per possession', 'higher', pct),
  meta('drb_pct', 'Def. rebound %', 'Share of opponent misses they rebound', 'higher', pct),
  meta('opp_ftr', 'Opp. FT rate', 'Free throw attempts allowed per field goal attempt', 'lower', pct),
];

export const SHOOTING: ScoutMetricMeta[] = [
  meta('two_pct', '2P%', 'Two point field goal %', 'higher', pct),
  meta('three_pct', '3P%', 'Three point field goal %', 'higher', pct),
  meta('ft_pct', 'FT%', 'Free throw %', 'higher', pct),
  meta('opp_two_pct', 'Opp. 2P%', 'Two point field goal % allowed', 'lower', pct),
  meta('opp_three_pct', 'Opp. 3P%', 'Three point field goal % allowed', 'lower', pct),
];

export const STYLE: ScoutMetricMeta[] = [
  meta('tempo', 'Tempo', 'Possessions per 40 minutes', undefined, fixed),
  meta('three_rate', '3PA rate', 'Share of field goal attempts from three', undefined, pct),
  meta('opp_three_rate', 'Opp. 3PA rate', 'Share of opponent attempts from three', undefined, pct),
  meta('assist_rate', 'Assist rate', 'Assists per made field goal', 'higher', pct),
  meta('steal_rate', 'Steal rate', 'Steals per opponent possession', 'higher', pct),
  meta('block_rate', 'Block rate', 'Blocks per opponent two point attempt', 'higher', pct),
  meta('two_share', 'Points from 2s', 'Share of points from two point field goals', undefined, pct),
  meta('three_share', 'Points from 3s', 'Share of points from threes', undefined, pct),
  meta('ft_share', 'Points from FTs', 'Share of points from free throws', undefined, pct),
];

export const RATINGS: ScoutMetricMeta[] = [
  meta('offensive_rating', 'Off. rating', 'Points scored per 100 possessions', 'higher', fixed),
  meta('defensive_rating', 'Def. rating', 'Points allowed per 100 possessions', 'lower', fixed),
  meta('adjusted_efficiency_rating', 'Adj. efficiency', 'Net efficiency adjusted for opponents', 'higher', fixed),
  meta('height', 'Height', 'Minutes-weighted average height', 'higher', inches),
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

/** Experience as years, continuity as a share; neither is ranked. */
export const formatExperience = (value: number | null) => (value === null ? '-' : `${value.toFixed(2)} yrs`);
export const formatContinuity = (value: number | null) => (value === null ? '-' : `${(value * 100).toFixed(0)}%`);
