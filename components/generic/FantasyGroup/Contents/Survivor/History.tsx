'use client';

import { Button, Modal, Typography } from '@esmalley/react-material-ui';
import { Fantasy } from '@srating-io/types';
import Run from './Run';

/** Every round these entries have played and how each one went. */
const History = (
  { fantasy_entrys, onClose }:
  { fantasy_entrys: Fantasy.FantasyEntry[]; onClose: (e: React.SyntheticEvent) => void },
) => {
  return (
    // a long run is taller than the viewport, and the modal does not scroll on its own
    <Modal open onClose = {onClose} paperStyle = {{ width: '100%', maxWidth: 520, maxHeight: 'calc(100vh - 128px)', overflowY: 'auto' }}>
      <Typography type = 'h6'>Your history</Typography>
      {fantasy_entrys.map((row) => (
        <div key = {row.fantasy_entry_id} style = {{ marginTop: 12 }}>
          <Run fantasy_entry = {row} title = {row.name} />
        </div>
      ))}
      <div style = {{ textAlign: 'right', marginTop: 20 }}>
        <Button onClick = {onClose} title = 'Close' value = 'close' />
      </div>
    </Modal>
  );
};

export default History;
