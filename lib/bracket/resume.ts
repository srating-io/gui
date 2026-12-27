import type { BracketCandidate, BracketGame, Resume } from './types';

/** The ncaa's quadrant cutoffs by site, against our own rank. Same numbers as the api's getResume. */
const QUAD_CUTOFFS = {
  home: [30, 75, 160],
  neutral: [50, 100, 200],
  away: [75, 135, 240],
};

type Site = keyof typeof QUAD_CUTOFFS;

const emptyResume = (wab: number): Resume => ({
  record: { wins: 0, losses: 0 },
  conference_record: { wins: 0, losses: 0 },
  wab,
  quads: {
    1: { wins: 0, losses: 0 },
    2: { wins: 0, losses: 0 },
    3: { wins: 0, losses: 0 },
    4: { wins: 0, losses: 0 },
  },
});

type Result = Pick<BracketGame, 'home_team_id' | 'away_team_id' | 'home_score' | 'away_score' | 'status'>;

/** Null until the game is final with a real result: a missing score is not a loss. */
export const getWinner = ({ status, home_team_id, away_team_id, home_score, away_score }: Result): string | null => {
  const isMissing = (score: Result['home_score']) => score === null || score === undefined;

  if (status !== 'final' || isMissing(home_score) || isMissing(away_score) || Number(home_score) === Number(away_score)) {
    return null;
  }

  return Number(home_score) > Number(away_score) ? home_team_id : away_team_id;
};

const getQuad = (rank: number, site: Site): 1 | 2 | 3 | 4 => {
  const [q1, q2, q3] = QUAD_CUTOFFS[site];

  if (rank <= q1) {
    return 1;
  }
  if (rank <= q2) {
    return 2;
  }
  return rank <= q3 ? 3 : 4;
};

/**
 * What every team has earned so far, in one pass over the season.
 */
export const getResumes = (candidates: BracketCandidate[], games: BracketGame[]): { [team_id: string]: Resume } => {
  const team_id_x_candidate: { [team_id: string]: BracketCandidate } = {};
  const resumes: { [team_id: string]: Resume } = {};

  for (const candidate of candidates) {
    team_id_x_candidate[candidate.team_id] = candidate;
    resumes[candidate.team_id] = emptyResume(candidate.wab);
  }

  const add = (team_id: string, opponent_team_id: string, site: Site, won: boolean) => {
    const resume = resumes[team_id];

    if (!resume) {
      return;
    }

    const opponent = team_id_x_candidate[opponent_team_id];
    const column = won ? 'wins' : 'losses';

    resume.record[column] += 1;

    if (opponent) {
      resume.quads[getQuad(opponent.rank, site)][column] += 1;
    }
  };

  for (const game of games) {
    const winner = getWinner(game);

    if (!winner) {
      continue;
    }

    const neutral = +game.neutral_site === 1;

    add(game.home_team_id, game.away_team_id, neutral ? 'neutral' : 'home', winner === game.home_team_id);
    add(game.away_team_id, game.home_team_id, neutral ? 'neutral' : 'away', winner === game.away_team_id);
  }

  return resumes;
};
