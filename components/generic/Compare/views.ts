import Organization from '@/components/helpers/Organization';

export type CompareView = 'team' | 'player' | 'trends' | 'scouting' | 'history';

const titles: {[view in CompareView]: string} = {
  team: 'Overview',
  player: 'Players',
  trends: 'Trends',
  scouting: 'Scouting',
  history: 'History',
};

/** The tabs in order. The scouting report is tuned to the college game, so only cbb has it. */
export const getTabs = (organization_id: string): { value: CompareView; title: string }[] => {
  const views: CompareView[] = ['team', 'player', 'trends'];

  if (organization_id === Organization.getCBBID()) {
    views.push('scouting');
  }

  views.push('history');

  return views.map((value) => ({ value, title: titles[value] }));
};

/**
 * The tab a url means. Links from before the tabs were flattened still work: previous matchups was
 * a subview of trends, and the table a subview of team.
 */
export const resolveView = (
  { view, subview, organization_id }:
  { view?: string | null; subview?: string | null; organization_id: string; },
): { view: CompareView; subview: string | null } => {
  if (view === 'trends' && subview === 'previous_matchups') {
    return { view: 'history', subview: null };
  }

  const tab = getTabs(organization_id).find((row) => row.value === view);

  return {
    view: tab ? tab.value : 'team',
    subview: view === 'trends' && subview === 'ranking' ? subview : null,
  };
};
