/**
 * The projected ncaa tournament field. Everything in lib/bracket is plain data in, plain data out:
 * no fetching, no React, so a past season can be replayed to check the rules against the real one.
 */

export type Bid = 'auto' | 'at_large' | 'out';

/** A team as the rules see it, boiled down from its row in the ranking. */
export type BracketCandidate = {
  team_id: string;
  conference_id: string | null;
  rank: number;
  /** adjusted efficiency, points per 100 possessions better than an average team */
  efficiency: number;
};

export type BracketGame = {
  game_id: string;
  home_team_id: string;
  away_team_id: string;
  home_score: number | string | null;
  away_score: number | string | null;
  neutral_site: number | string;
  status: string;
  start_date: string;
  start_timestamp: number;
};

export type Record = { wins: number; losses: number };

export type Resume = {
  record: Record;
  conference_record: Record;
  /** wins above bubble: actual wins less what a bubble team would expect from the same schedule */
  wab: number;
  quads: { 1: Record; 2: Record; 3: Record; 4: Record };
};

export type ProjectedTeam = {
  team_id: string;
  conference_id: string | null;
  rank: number;
  bid: Bid;
  /** place on the seed list, 1 is the best team in the field. Teams left out carry on from there. */
  overall_seed: number;
  /** null for a team left out */
  seed: number | null;
  region: string | null;
  is_play_in: boolean;
  resume: Resume;
};

export type Projection = {
  field: ProjectedTeam[];
  /** the best teams left out, closest to the field first */
  out: ProjectedTeam[];
  /** regions in the order of their top seed: 1 and 4 meet in the final four, as do 2 and 3 */
  regions: string[];
  /** principles the placement had to relax, empty in the usual case */
  relaxed: string[];
};
