'use client';

import { Typography, useTheme } from '@esmalley/react-material-ui';
import { useBracket } from './context';
import { column_gap, getSlotWidth } from './Slot';
import useRoundDates from './useRoundDates';

const rounds = ['Round 1', 'Round 2', 'Sweet 16', 'Elite 8'];

/**
 * Names the columns under it, so it shares their widths. The final four and championship sit in
 * the middle of the bracket and carry their own names.
 */
const RoundBanner = () => {
  const theme = useTheme();
  const { isProjection } = useBracket();
  const round_x_date = useRoundDates();

  const getSide = (isRightSide: boolean) => (
    <div style = {{ display: 'flex', gap: column_gap, flexDirection: isRightSide ? 'row-reverse' : 'row' }}>
      {rounds.map((name, i) => (
        <div key = {name} style = {{ width: getSlotWidth(i + 1, isProjection), textAlign: 'center' }}>
          <Typography type = 'caption' style = {{ fontWeight: 'bold' }}>{name}</Typography>
          <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{round_x_date[i + 1] || ''}</Typography>
        </div>
      ))}
    </div>
  );

  return (
    <div style = {{ display: 'flex', justifyContent: 'space-between', padding: '10px 5px' }}>
      {getSide(false)}
      {getSide(true)}
    </div>
  );
};

export default RoundBanner;
