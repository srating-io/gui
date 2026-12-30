'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';

import LockIcon from '@esmalley/react-material-icons/Lock';
import { useAppDispatch } from '@/redux/hooks';
import { setLoading } from '@/redux/features/loading-slice';
import { Button, Typography, useTheme } from '@esmalley/react-material-ui';

/**
 * A chart behind a blur, so the locked state reads as a teaser rather than a missing chart.
 * The children are public: hand it made-up points, never the paid ones.
 */
const LockedPreview = ({ text, children }: { text: string; children: React.ReactNode }) => {
  const theme = useTheme();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [, startTransition] = useTransition();

  const handleSubscribe = () => {
    dispatch(setLoading(true));
    startTransition(() => {
      router.push('/pricing');
    });
  };

  return (
    <div style = {{ position: 'relative' }}>
      <div aria-hidden style = {{ filter: 'blur(5px)', opacity: 0.5, pointerEvents: 'none', userSelect: 'none' }}>
        {children}
      </div>
      <div style = {{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '0px 20px',
      }}>
        <LockIcon style = {{ fontSize: 32, color: theme.text.secondary }} />
        <Typography type = 'body1' style = {{ margin: '8px 0px 12px 0px' }}>{text}</Typography>
        <Button buttonStyle = {{ backgroundColor: theme.amber[700] }} onClick = {handleSubscribe} title = 'Subscribe' value = 'subscribe' />
      </div>
    </div>
  );
};

export default LockedPreview;
