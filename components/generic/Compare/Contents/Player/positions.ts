import Organization from '@/components/helpers/Organization';

export type PositionGroup = 'guards' | 'forwards' | 'centers' | 'other' | 'passing' | 'rushing' | 'receiving';

const basketball: {[position: string]: PositionGroup} = { G: 'guards', F: 'forwards', C: 'centers' };

const football: {[position: string]: PositionGroup} = {
  QB: 'passing', FB: 'rushing', RB: 'rushing', TE: 'receiving', WR: 'receiving',
};

/**
 * The table a player belongs in. The nba lists hybrids like F-C, which go by the first position,
 * and some players have none at all. Football only has stats for the offense, so the rest have no group.
 */
export const getPositionGroup = (position: string | null | undefined, organization_id: string): PositionGroup | null => {
  if (organization_id === Organization.getCFBID()) {
    return football[position || ''] || null;
  }

  return basketball[(position || '').split('-')[0]] || 'other';
};
