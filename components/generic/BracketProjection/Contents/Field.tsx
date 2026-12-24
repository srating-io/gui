'use client';

import { Typography } from '@esmalley/react-material-ui';
import type { BracketProjectionData } from '../load.server';
import TeamTable from './TeamTable';

/**
 * The whole seed list, after the conferences that send more than one team.
 */
const Field = ({ data, path }: { data: BracketProjectionData; path: string; }) => {
  const { field } = data.projection;
  const conference_id_x_bids: { [conference_id: string]: number } = {};

  for (const { conference_id } of field) {
    if (conference_id) {
      conference_id_x_bids[conference_id] = (conference_id_x_bids[conference_id] || 0) + 1;
    }
  }

  const all = Object.entries(conference_id_x_bids).sort((a, b) => b[1] - a[1]);
  const multiple = all.filter(([, bids]) => bids > 1);

  return (
    <div style = {{ maxWidth: 1100, margin: '0 auto' }}>
      <Typography type = 'h6' style = {{ marginTop: 20 }}>Bids by conference</Typography>
      <div style = {{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px', marginTop: 5 }}>
        {multiple.map(([conference_id, bids]) => (
          <Typography key = {conference_id} type = 'body2'>{data.conference_id_x_code[conference_id] || 'Unknown'} <b>{bids}</b></Typography>
        ))}
        <Typography type = 'body2'>{all.length - multiple.length} others <b>1</b></Typography>
      </div>
      <Typography type = 'h6' style = {{ marginTop: 20 }}>Seed list</Typography>
      <TeamTable rows = {field} data = {data} path = {path} sortKey = 'FIELD' groupBySeed />
    </div>
  );
};

export default Field;
