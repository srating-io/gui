'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setLoading } from '@/redux/features/loading-slice';
import AccountHandler from '@/components/generic/AccountHandler';
import { Button, Paper, Typography, useTheme } from '@esmalley/react-material-ui';

/**
 * The accuracy page is the free preview locked visitors get sent to, so it makes its pitch after
 * the numbers, once they have made the case. Logged in visitors skip it.
 */
const ClientWrapper = ({ children }) => {
  const theme = useTheme();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const dispatch = useAppDispatch();
  const isValidSession = useAppSelector((state) => state.userReducer.isValidSession);
  const [accountOpen, setAccountOpen] = useState(false);

  const handleSubscribe = () => {
    dispatch(setLoading(true));
    startTransition(() => {
      router.push('/pricing');
    });
  };

  return (
    <>
      {children}
      {
        isValidSession ? '' :
          <div style = {{ display: 'flex', justifyContent: 'center', padding: '20px 5px' }}>
            <Paper elevation = {3} style = {{ maxWidth: 560, width: '100%', padding: 20, textAlign: 'center' }}>
              <Typography type = 'h6'>Get the projections before tip-off</Typography>
              <Typography style = {{ color: theme.text.secondary, margin: '5px 0px 15px 0px' }} type = 'body1'>
                Subscribers see the win probability and projected score for every game before it starts, plus every game of the season plotted against its result. Just $5 per month.
              </Typography>
              <Button buttonStyle = {{ backgroundColor: theme.amber[700] }} onClick = {handleSubscribe} title = 'Subscribe' value = 'subscribe' />
              <div style = {{ marginTop: 10 }}>
                <Typography type = 'a' style = {{ cursor: 'pointer' }} onClick = {() => setAccountOpen(true)}>Already subscribed? Log in</Typography>
              </div>
            </Paper>
          </div>
      }
      <AccountHandler open = {accountOpen} closeHandler = {() => setAccountOpen(false)} />
    </>
  );
};

export default ClientWrapper;
