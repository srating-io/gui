'use client';

import { Typography, useTheme } from '@esmalley/react-material-ui';
import type { BracketProjectionData } from '../load.server';
import TeamTable from './TeamTable';

/**
 * The teams closest to the cut line on either side.
 */
const Bubble = ({ data, path }: { data: BracketProjectionData; path: string; }) => {
  const theme = useTheme();
  const { field, out } = data.projection;

  const at_large = field.filter((row) => row.bid === 'at_large');
  const last_in = at_large.filter((row) => row.is_play_in);

  const groups = [
    { title: 'Last four byes', caption: 'The last at-large teams that go straight to the first round.', rows: at_large.filter((row) => !row.is_play_in).slice(-4) },
    { title: `Last ${last_in.length} in`, caption: 'At-large teams that start in the Opening Round.', rows: last_in },
    { title: 'First four out', caption: 'The next teams in line.', rows: out.slice(0, 4) },
    { title: 'Next four out', caption: '', rows: out.slice(4, 8) },
  ];

  return (
    <div style = {{ maxWidth: 1100, margin: '0 auto' }}>
      {groups.map(({ title, caption, rows }) => (
        <div key = {title} style = {{ marginTop: 20 }}>
          <Typography type = 'h6'>{title}</Typography>
          {caption ? <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{caption}</Typography> : ''}
          <TeamTable rows = {rows} data = {data} path = {path} sortKey = {title} showBid = {false} />
        </div>
      ))}
    </div>
  );
};

export default Bubble;
