'use client';

import React from 'react';
import {
  Table, Tbody, Td, Thead, Tooltip, Tr, useTheme,
} from '@esmalley/react-material-ui';
import { Team } from '@srating-io/types';

const QUADS: Team.Quad[] = [1, 2, 3, 4];

/**
 * The season by sRating quadrant: wins and losses in each, and how many games are left in each.
 * Games still to come are anything not final, read from the schedule since the resume is cached.
 */
const QuadGrid = (
  {
    resume,
    statuses,
  }:
  {
    resume: Extract<Team.getResumeResults, { games: unknown }>;
    statuses: {[game_id: string]: string};
  },
) => {
  const theme = useTheme();

  const colors: {[quad in Team.Quad]: string} = {
    1: theme.success.main,
    2: theme.info.main,
    3: theme.warning.main,
    4: theme.grey[500],
  };

  const remaining: {[quad in Team.Quad]: number} = { 1: 0, 2: 0, 3: 0, 4: 0 };

  for (const [game_id, game] of Object.entries(resume.games)) {
    if (game.quad && statuses[game_id] && statuses[game_id] !== 'final') {
      remaining[game.quad] += 1;
    }
  }

  const headStyle: React.CSSProperties = {
    padding: '4px 6px',
    whiteSpace: 'nowrap',
    textAlign: 'center',
    backgroundColor: theme.mode === 'light' ? theme.grey[200] : theme.grey[900],
  };

  const labelStyle: React.CSSProperties = { padding: '6px', whiteSpace: 'nowrap', color: theme.text.secondary };
  const cellStyle: React.CSSProperties = { padding: '6px', whiteSpace: 'nowrap', textAlign: 'center' };
  const stripe = (index: number) => {
    if (theme.mode === 'light') {
      return index % 2 === 0 ? theme.grey[200] : theme.grey[300];
    }
    return index % 2 === 0 ? theme.grey[800] : theme.grey[900];
  };

  return (
    <div style = {{ maxWidth: 420, marginTop: 12 }}>
      <Table>
        <Thead>
          <Tr>
            <Td style = {headStyle}></Td>
            {QUADS.map((quad) => (
              <Td key = {quad} style = {{ ...headStyle, color: colors[quad], fontWeight: 600 }}>
                <Tooltip text = {'sRating quadrant: srating.io\'s own ranking of the opponent, not the NCAA NET'} position = 'top'>
                  <span>Q{quad}</span>
                </Tooltip>
              </Td>
            ))}
          </Tr>
        </Thead>
        <Tbody>
          <Tr style = {{ backgroundColor: stripe(0) }}>
            <Td style = {labelStyle}>Record</Td>
            {QUADS.map((quad) => <Td key = {quad} style = {cellStyle}>{`${resume.record[quad].wins}-${resume.record[quad].losses}`}</Td>)}
          </Tr>
          <Tr style = {{ backgroundColor: stripe(1) }}>
            <Td style = {labelStyle}>Remaining</Td>
            {QUADS.map((quad) => <Td key = {quad} style = {cellStyle}>{remaining[quad]}</Td>)}
          </Tr>
        </Tbody>
      </Table>
    </div>
  );
};

export default QuadGrid;
