'use client';

import { useEffect } from 'react';
import { Typography, useTheme } from '@esmalley/react-material-ui';
import { Dates } from '@esmalley/ts-utils';
import useCountdown from '@/components/hooks/useCountdown';

/** Its own component, so the tick redraws this and not the card around it. */
const Deadline = ({ lock_datetime, headingType, onClose }: { lock_datetime: string; headingType: 'h6' | 'body1'; onClose: () => void }) => {
  const theme = useTheme();
  const countdown = useCountdown(lock_datetime);
  const passed = countdown === null;

  useEffect(() => {
    if (passed) {
      onClose();
    }
  }, [passed, onClose]);

  return (
    <>
      <Typography type = {headingType} style = {{ fontWeight: 600, whiteSpace: 'nowrap' }}>{countdown || 'Closed'}</Typography>
      <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
        {Dates.format(Dates.parse(lock_datetime, true), 'D, M jS @ g:i a')}
      </Typography>
    </>
  );
};

export default Deadline;
