'use client';

import { Button, Modal, Typography, useTheme } from '@esmalley/react-material-ui';


/**
 * Plain language guide to the projection accuracy page.
 *
 * It holds what used to sit above the chart as paragraphs, so the page itself leads with the
 * numbers. Render it only while open: the library Modal keeps its children mounted once rendered.
 */
const Help = (
  { open, onClose }:
  { open: boolean; onClose: (e: React.SyntheticEvent) => void; },
) => {
  const theme = useTheme();

  const headingStyle: React.CSSProperties = { margin: '14px 0px 2px 0px' };
  const bodyStyle: React.CSSProperties = { color: theme.text.secondary };

  return (
    // taller than a phone viewport, and the modal does not scroll on its own
    <Modal open = {open} onClose = {onClose} paperStyle = {{ maxHeight: 'calc(100vh - 128px)', overflowY: 'auto' }}>
      <Typography type = 'h6'>How to read this</Typography>

      <Typography type = 'body2' style = {{ ...bodyStyle, marginTop: 8 }}>
        Before every game the model gives each team a win probability and projects the final score.
        This page grades those pre-game calls against the results, for today, yesterday, the past
        week and month, this season and all time.
      </Typography>

      <Typography type = 'subtitle2' style = {headingStyle}>Win %</Typography>
      <Typography type = 'body2' style = {bodyStyle}>
        How often the projected winner won, grouped by how confident the projection was. A well
        calibrated model wins about 70% of its 70% calls. On the season chart, a band below the
        dashed line was too bold and one above it too cautious.
      </Typography>

      <Typography type = 'subtitle2' style = {headingStyle}>Margin</Typography>
      <Typography type = 'body2' style = {bodyStyle}>
        How far the projected score margin landed from the final margin, in points. Each card shows
        how the games spread across misses of 0-2, 3-6, 7-9, 10-14 and 15+ points, and the average
        miss. Lower is better.
      </Typography>
      <Typography type = 'body2' style = {{ ...bodyStyle, marginTop: 6 }}>
        The season chart plots every game, projected home margin against the final one. On the
        dashed line the call was exact, and the shaded corners are games where the projection
        picked the wrong winner.
      </Typography>

      <div style = {{ textAlign: 'right', marginTop: 20 }}>
        <Button onClick = {onClose} title = {'Close'} value = 'close' />
      </div>
    </Modal>
  );
};

export default Help;
