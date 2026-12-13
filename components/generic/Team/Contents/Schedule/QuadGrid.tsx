'use client';

import React from 'react';
import {
  Paper, Tooltip, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { Team } from '@srating-io/types';

const QUADS: Team.Quad[] = [1, 2, 3, 4];

/**
 * The season by sRating quadrant, one card each: wins and losses, and how many games are left.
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

  return (
    <div style = {{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
      {QUADS.map((quad) => (
        <Paper key = {quad} elevation = {2} style = {{ padding: '8px 12px', minWidth: 80, textAlign: 'center' }}>
          <Tooltip text = {'sRating quadrant: srating.io\'s own ranking of the opponent, not the NCAA NET'} position = 'top'>
            <Typography type = 'caption' style = {{ color: colors[quad], fontWeight: 600 }}>Q{quad}</Typography>
          </Tooltip>
          <Typography type = 'h6'>{`${resume.record[quad].wins}-${resume.record[quad].losses}`}</Typography>
          <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{remaining[quad]} remaining</Typography>
        </Paper>
      ))}
    </div>
  );
};

export default QuadGrid;
