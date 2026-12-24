'use client';

import Team from '@/components/helpers/Team';
import Url from '@/components/helpers/Url';
import { useNavigation } from '@/components/hooks/useNavigation';
import type { ProjectedTeam, Record } from '@/lib/bracket/types';
import { Objector } from '@esmalley/ts-utils';
import { Table, Tbody, Td, Thead, Tr, useTheme } from '@esmalley/react-material-ui';
import type { BracketProjectionData } from '../load.server';

const bid_x_label = { auto: 'Automatic', at_large: 'At-large', out: '-' };

const getRecord = ({ wins, losses }: Record): string => `${wins}-${losses}`;

const getWab = (wab: number): string => {
  const text = wab.toFixed(1);

  // a hair under zero rounds to "-0.0"
  if (+text === 0) {
    return '0.0';
  }

  return wab > 0 ? `+${text}` : text;
};

const TeamTable = ({ rows, data, path }: { rows: ProjectedTeam[]; data: BracketProjectionData; path: string; }) => {
  const theme = useTheme();
  const navigation = useNavigation();

  const cellStyle = { padding: '6px 8px', textAlign: 'center', whiteSpace: 'nowrap' };
  const nameStyle = { ...cellStyle, textAlign: 'left' };
  const headStyle = { ...cellStyle, fontWeight: 600, color: theme.text.secondary };

  const columns: { label: string; style?: object; get: (row: ProjectedTeam) => React.ReactNode }[] = [
    { label: '#', get: (row) => row.overall_seed },
    { label: 'Seed', get: (row) => row.seed || '-' },
    { label: 'Team', style: nameStyle, get: (row) => new Team({ team: data.teams[row.team_id] }).getName() },
    { label: 'Conf', get: (row) => (row.conference_id && data.conference_id_x_code[row.conference_id]) || '-' },
    { label: 'Bid', get: (row) => bid_x_label[row.bid] },
    { label: 'Record', get: (row) => getRecord(row.resume.record) },
    { label: 'Conf record', get: (row) => getRecord(row.resume.conference_record) },
    { label: 'sRating rank', get: (row) => row.rank },
    { label: 'Wins above bubble', get: (row) => getWab(row.resume.wab) },
    { label: 'Q1', get: (row) => getRecord(row.resume.quads[1]) },
    { label: 'Q2', get: (row) => getRecord(row.resume.quads[2]) },
    { label: 'Q3', get: (row) => getRecord(row.resume.quads[3]) },
    { label: 'Q4', get: (row) => getRecord(row.resume.quads[4]) },
  ];

  return (
    <div style = {{ overflowX: 'auto' }}>
      <Table>
        <Thead>
          <Tr>
            {columns.map(({ label, style }) => <Td key = {label} style = {Objector.extender({}, headStyle, style ? { textAlign: 'left' } : {})}>{label}</Td>)}
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((row) => (
            <Tr
              key = {row.team_id}
              style = {{ cursor: 'pointer', '&:hover': { backgroundColor: theme.action.hover } }}
              onClick = {() => navigation.team(Url.team({ sport: path, team: data.teams[row.team_id] }))}
            >
              {columns.map(({ label, style, get }) => <Td key = {label} style = {style || cellStyle}>{get(row)}</Td>)}
            </Tr>
          ))}
        </Tbody>
      </Table>
    </div>
  );
};

export default TeamTable;
