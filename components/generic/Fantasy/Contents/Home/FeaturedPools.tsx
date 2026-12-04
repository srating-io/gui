'use client';

import { Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { LeagueRow } from '@/components/helpers/FantasyHome';
import LeagueTile from './LeagueTile';
import type { AccountGate } from './useAccountGate';


/** The site's own free pools, the easiest way in, so they sit above everything user run. */
const FeaturedPools = (
  {
    rows,
    gate,
    showMode,
  }:
  {
    rows: LeagueRow[];
    gate: AccountGate;
    showMode: boolean;
  },
) => {
  const theme = useTheme();

  if (!rows.length) {
    return null;
  }

  return (
    <div style = {{ marginTop: 20 }}>
      <Typography type = 'h6'>Official free pools</Typography>
      <Paper style = {{ padding: 16 }}>
        <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
          Run by srating.io and free to enter. A new one opens every month, so there is always a fresh start.
        </Typography>
        {rows.map((row) => (
          <LeagueTile key = {row.fantasy_group.fantasy_group_id} row = {row} gate = {gate} showMode = {showMode} />
        ))}
      </Paper>
    </div>
  );
};

export default FeaturedPools;
