'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setLoading } from '@/redux/features/loading-slice';
import AccountHandler from '@/components/generic/AccountHandler';
import { Button, Paper, Typography, useTheme } from '@esmalley/react-material-ui';

/**
 * The accuracy page is the free preview locked visitors get sent to, so it explains itself up top
 * and makes its pitch after the numbers, once they have made the case. Logged in visitors skip it.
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
      <div style = {{ textAlign: 'center', maxWidth: 700, margin: '0px auto 10px auto', padding: '0px 5px' }}>
        <Typography type = 'h6'>Projection accuracy</Typography>
        <Typography style = {{ color: theme.text.secondary }} type = 'body1'>
          Before every game the model gives each team a win probability and projects the final score.
          Here is how those calls held up against the results, today, over the past week and month, this season and all time.
        </Typography>
      </div>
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
