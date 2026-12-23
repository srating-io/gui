'use client';

import { Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { Dates } from '@esmalley/ts-utils';
import { SlateRow } from './rows';
import { EdgeCell, MatchupButton, PickButton, RankedName, WinCell } from './SlateGames';

const COUNT = 5;

/**
 * The strongest teams this entry can still take, across the whole slate, so most choices happen
 * without touching the list. Takes rows already filtered and ordered, so it ranks the same way.
 */
const BestAvailable = (
  {
    rows,
    selectedKey,
    sending,
    locked,
    byProbability,
    rankKey,
    numberOfTeams,
    onToggle,
  }:
  {
    rows: SlateRow[];
    selectedKey: string | null;
    sending: boolean;
    locked: boolean;
    byProbability: boolean;
    rankKey: string;
    numberOfTeams: number;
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
        {best.map((row) => (
          <Paper key = {row.key} elevation = {2} style = {{ padding: 10, minWidth: 190, flex: '0 0 auto' }}>
            <Typography type = 'body2'>
              <RankedName name = {row.teamName} summary = {row.summary} rankKey = {rankKey} numberOfTeams = {numberOfTeams} />
            </Typography>
            <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
              {`${row.atHome ? 'vs' : '@'} ${row.opponentName} · ${Dates.format(Dates.parse(row.game.start_datetime, true), 'D g:i a')}`}
            </Typography>
            <div style = {{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 6 }}>
              {byProbability ? <WinCell row = {row} byProbability /> : <EdgeCell eloGap = {row.eloGap} />}
              <div style = {{ display: 'flex', alignItems: 'center' }}>
                <MatchupButton row = {row} iconOnly />
                <PickButton row = {row} chosen = {row.key === selectedKey} disabled = {sending} onToggle = {onToggle} />
              </div>
            </div>
          </Paper>
        ))}
      </div>
    </div>
  );
};

export default BestAvailable;
