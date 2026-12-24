'use client';

import Organization from '@/components/helpers/Organization';
import Team from '@/components/helpers/Team';
import Url from '@/components/helpers/Url';
import RankTable from '@/components/generic/RankTable';
import { useNavigation } from '@/components/hooks/useNavigation';
import type { ProjectedTeam, Record } from '@/lib/bracket/types';
import { TableColumnsType } from '@esmalley/react-material-ui';
import type { BracketProjectionData } from '../load.server';

const bid_x_label = { auto: 'Automatic', at_large: 'At-large', out: '-' };

const getColumn = (id: string, label: string, tooltip: string, width: number, sort: 'lower' | 'higher' = 'lower', sticky = false) => ({
  id,
  numeric: true,
  sort,
  sticky,
  organization_ids: [Organization.getCBBID()],
  graphable: false,
  widths: { default: width },
  getLabel: () => label,
  getTooltip: () => tooltip,
  getViews: () => ['team'],
});

// every column has a width, so the tables stacked on the bubble tab line up
const columns: TableColumnsType = {
  overall_seed: getColumn('overall_seed', '#', 'Place on the seed list', 40, 'lower', true),
  seed: getColumn('seed', 'Seed', 'Seed in the region', 60, 'lower', true),
  name: getColumn('name', 'Team', 'Team name', 130, 'lower', true),
  conference: getColumn('conference', 'Conf.', 'Conference', 90),
  bid: getColumn('bid', 'Bid', 'Automatic or at-large bid', 85),
  record: getColumn('record', 'W/L', 'Win/Loss', 60, 'higher'),
  conf_record: getColumn('conf_record', 'C W/L', 'Conference win/loss', 65, 'higher'),
  rank: getColumn('rank', 'Rk', 'sRating rank', 50),
  wab: getColumn('wab', 'WAB', 'Wins above bubble: wins beyond what a team on the edge of the field would expect from the same schedule', 60, 'higher'),
  q1: getColumn('q1', 'Q1', 'Quadrant 1 record, the hardest games', 50, 'higher'),
  q2: getColumn('q2', 'Q2', 'Quadrant 2 record', 50, 'higher'),
  q3: getColumn('q3', 'Q3', 'Quadrant 3 record', 50, 'higher'),
  q4: getColumn('q4', 'Q4', 'Quadrant 4 record, the easiest games', 50, 'higher'),
};

const getRecord = ({ wins, losses }: Record): string => `${wins}-${losses}`;

const getWab = (wab: number): string => {
  const text = wab.toFixed(1);

  // a hair under zero rounds to "-0.0"
  if (+text === 0) {
    return '0.0';
  }

  return wab > 0 ? `+${text}` : text;
};

type SortValue = string | number;

/** Records and signed numbers are shown as text, so the sort reads the values behind them. */
const getComparator = (order: string, orderBy: string, direction?: string) => (a, b): number => {
  const a_values: SortValue[] = a.sort_values[orderBy] || [a[orderBy]];
  const b_values: SortValue[] = b.sort_values[orderBy] || [b[orderBy]];
  const sign = (order === 'desc' ? -1 : 1) * (direction === 'higher' ? -1 : 1);

  for (let i = 0; i < a_values.length; i++) {
    if (a_values[i] !== b_values[i]) {
      return a_values[i] < b_values[i] ? -sign : sign;
    }
  }

  return a.overall_seed - b.overall_seed;
};

const TeamTable = (
  { rows, data, path, sortKey, showBid = true, groupBySeed = false, highlight_conference_id = null }:
  { rows: ProjectedTeam[]; data: BracketProjectionData; path: string; sortKey: string; showBid?: boolean; groupBySeed?: boolean; highlight_conference_id?: string | null; },
) => {
  const navigation = useNavigation();

  // fewer losses is better, so they count against the wins
  const getRecordSort = ({ wins, losses }: Record): SortValue[] => [wins, -losses];

  const tableRows = rows.map(({ team_id, conference_id, overall_seed, seed, bid, rank, resume }) => ({
    team_id,
    conference_id,
    overall_seed,
    name: new Team({ team: data.teams[team_id] }).getName(),
    seed,
    conference: (conference_id && data.conference_id_x_code[conference_id]) || '-',
    bid: bid_x_label[bid],
    record: getRecord(resume.record),
    conf_record: getRecord(resume.conference_record),
    rank,
    wab: getWab(resume.wab),
    q1: getRecord(resume.quads[1]),
    q2: getRecord(resume.quads[2]),
    q3: getRecord(resume.quads[3]),
    q4: getRecord(resume.quads[4]),
    sort_values: {
      // a team left out has no seed
      seed: [seed || 99],
      record: getRecordSort(resume.record),
      conf_record: getRecordSort(resume.conference_record),
      wab: [resume.wab],
      q1: getRecordSort(resume.quads[1]),
      q2: getRecordSort(resume.quads[2]),
      q3: getRecordSort(resume.quads[3]),
      q4: getRecordSort(resume.quads[4]),
    },
  }));

  const getTeamHref = (team_id: string) => Url.team({ sport: path, team: data.teams[team_id] });

  return (
    <RankTable
      rows = {tableRows}
      columns = {columns}
      displayColumns = {Object.keys(columns).filter((id) => showBid || id !== 'bid')}
      rowKey = 'team_id'
      defaultSortOrder = 'asc'
      defaultSortOrderBy = {groupBySeed ? 'seed' : 'overall_seed'}
      groupBy = {groupBySeed ? 'seed' : undefined}
      defaultEmpty = '-'
      sessionStorageKey = {`${path}.BRACKET.${sortKey}`}
      handleRowClick = {(team_id) => navigation.team(getTeamHref(team_id))}
      getRowHref = {getTeamHref}
      customSortComparator = {getComparator}
      isHighlighted = {(row: { conference_id?: string }) => !!highlight_conference_id && row.conference_id === highlight_conference_id}
    />
  );
};

export default TeamTable;
