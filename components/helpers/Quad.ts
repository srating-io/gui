import type { Team } from '@srating-io/types';

/**
 * sRating quadrants (team.getResume): the NCAA's quadrant cutoffs, read against srating.io's own
 * rank of the opponent. The tooltip says so wherever a quadrant shows, since it is not the NET.
 */

const SITE_LABEL = { home: 'at home', away: 'away', neutral: 'at a neutral site' };

export const getQuadTooltip = (game: Team.ResumeGame): string => {
  if (!game.quad) {
    return 'Unranked opponent, so no quadrant';
  }
  return `sRating Q${game.quad}: opponent ranked #${game.opponent_rank} by srating.io (not the NCAA NET), ${SITE_LABEL[game.site]}`;
};
