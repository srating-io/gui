'use client';

import { Button, Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { Dates } from '@esmalley/ts-utils';
import { SlateRow } from './rows';
import { EdgeCell, RankedName, WinCell } from './SlateTable';

const COUNT = 5;

/**
 * The strongest teams this entry can still take, across the whole slate, so most choices happen
 * without touching the table. Takes rows already filtered and ordered, so it ranks the same way.
 */
const BestAvailable = (
  {
    rows,
    selectedTeamID,
    sending,
    locked,
    byProbability,
    rankKey,
    onToggle,
  }:
  {
    rows: SlateRow[];
    selectedTeamID: string | null;
    sending: boolean;
    locked: boolean;
    byProbability: boolean;
    rankKey: string;
    onToggle: (row: SlateRow) => void;
  },
) => {
  const theme = useTheme();

  const best = rows.filter((row) => !row.used && !row.started).slice(0, COUNT);

  if (locked || !best.length) {
    return null;
  }

  return (
    <div style = {{ marginBottom: 12 }}>
      <Typography type = 'subtitle1' style = {{ margin: '4px 5px', color: theme.text.secondary }}>Best available to you</Typography>
      <div style = {{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
        {best.map((row) => {
          const chosen = row.team_id === selectedTeamID;

          return (
            <Paper key = {row.key} style = {{ padding: 10, minWidth: 170, flex: '0 0 auto' }}>
              <Typography type = 'body1' style = {{ fontWeight: 600 }}>
                <RankedName name = {row.teamName} summary = {row.summary} rankKey = {rankKey} />
              </Typography>
              <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
                {`${row.atHome ? 'vs' : '@'} ${row.opponentName} · ${Dates.format(Dates.parse(row.game.start_datetime, true), 'D g:i a')}`}
              </Typography>
              <div style = {{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 6 }}>
                {byProbability ? <WinCell row = {row} byProbability /> : <EdgeCell eloGap = {row.eloGap} />}
                <Button
                  value = {row.team_id}
                  title = {chosen ? 'Chosen' : 'Pick'}
                  ink = {!chosen}
                  disabled = {sending}
                  onClick = {() => onToggle(row)}
                />
              </div>
            </Paper>
          );
        })}
      </div>
    </div>
  );
};

export default BestAvailable;
