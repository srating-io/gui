'use client';

import React from 'react';
import { Tooltip, Typography, useTheme } from '@esmalley/react-material-ui';
import { Factors, getFactors, getPace, LineupTotals } from '@/components/helpers/Lineup';

const ROWS: { label: string; key: keyof Factors; hint: string }[] = [
  { label: 'eFG%', key: 'efg', hint: 'Field goal percentage with a three counted as one and a half makes' },
  { label: 'Turnover %', key: 'turnovers', hint: 'Turnovers per 100 plays that ended in a shot, free throws or a turnover' },
  { label: 'Off. rebound %', key: 'offensiveRebounds', hint: 'Share of rebounds grabbed on their own missed shots' },
  { label: 'Free throw rate', key: 'freeThrows', hint: 'Free throws attempted per 100 field goals attempted' },
  { label: '3-point rate', key: 'threes', hint: 'Share of field goals attempted from three' },
  { label: 'Assist rate', key: 'assists', hint: 'Share of made field goals that were assisted' },
];

const format = (value: number | null) => (value === null ? '-' : value.toFixed(1));

/** Why a lineup works: how each side shot, rebounded and took care of the ball while it was on the floor. */
const Breakdown = ({ totals }: { totals: LineupTotals }) => {
  const theme = useTheme();
  const team = getFactors(totals.counts, totals.opponent_counts);
  const opponent = getFactors(totals.opponent_counts, totals.counts);
  const pace = getPace(totals);

  // plain elements: the library's Table paints its own card, and this already sits in a table row
  const cellStyle: React.CSSProperties = { padding: '3px 6px', whiteSpace: 'nowrap', textAlign: 'left', fontSize: 12 };
  const headStyle: React.CSSProperties = { ...cellStyle, color: theme.text.secondary };

  return (
    <div style = {{ maxWidth: 360, padding: '4px 0px 8px 0px' }}>
      <Tooltip text = 'Possessions per 40 minutes'>
        <span><Typography type = 'caption' style = {{ padding: '0px 6px' }}>{`Pace ${format(pace)}`}</Typography></span>
      </Tooltip>
      {totals.counts.field_goal_attempts || totals.opponent_counts.field_goal_attempts ? (
        <table style = {{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <td style = {headStyle} />
              <td style = {headStyle}><Typography type = 'caption'>Team</Typography></td>
              <td style = {headStyle}><Typography type = 'caption'>Opponent</Typography></td>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key = {row.key}>
                <td style = {cellStyle}><Tooltip text = {row.hint}><span>{row.label}</span></Tooltip></td>
                <td style = {cellStyle}>{format(team[row.key])}</td>
                <td style = {cellStyle}>{format(opponent[row.key])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <Typography type = 'caption' style = {{ display: 'block', padding: '4px 6px', color: theme.text.secondary }}>
          Shooting and rebounding are not in yet for these games.
        </Typography>
      )}
    </div>
  );
};

export default Breakdown;
