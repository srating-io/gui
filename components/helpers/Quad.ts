import type { Team } from '@srating-io/types';

/**
 * sRating quadrants (team.getResume): the NCAA's quadrant cutoffs, read against srating.io's own
 * rank of the opponent. Every place a quadrant shows says so, since it is not the NET.
 */

export const QUAD_NOTE = 'sRating quadrants use srating.io\'s own ranking of the opponent, not the NCAA NET. '
  + 'The rank cutoffs by site mirror the NCAA\'s (Q1: top 30 at home, top 50 neutral, top 75 away), '
  + 'so a game here can land in a different quadrant than on the selection committee\'s team sheet.';

const SITE_LABEL = { home: 'at home', away: 'away', neutral: 'at a neutral site' };

export const getQuadTooltip = (game: Team.ResumeGame): string => {
  if (!game.quad) {
    return 'Unranked opponent, so no quadrant';
  }
  return `sRating Q${game.quad}: opponent ranked #${game.opponent_rank}, ${SITE_LABEL[game.site]}`;
};

export const formatQuadRecord = (record: Team.QuadRecord): string => {
  return ([1, 2, 3, 4] as Team.Quad[]).map((quad) => `Q${quad} ${record[quad].wins}-${record[quad].losses}`).join(' · ');
};
