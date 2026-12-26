'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStripe } from '@stripe/react-stripe-js';

import Footer from '../Footer';
import Conversions from './Conversions';
import PaymentStatus from './PaymentStatus';
import { PaymentIntent, SetupIntent } from '@stripe/stripe-js';
import { Button, CircularProgress, Paper, Typography, useTheme } from '@esmalley/react-material-ui';


const Status = () => {
  const theme = useTheme();
  const stripe = useStripe();
  const router = useRouter();

  const [status, setStatus] = useState<string | null>(null);
  const [isSetup, setIsSetup] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [amount, setAmount] = useState(0);
  const [triggerConversion, setTriggerConversion] = useState(false);

  useEffect(() => {
    if (!stripe) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const piSecret = params.get('payment_intent_client_secret');
    const siSecret = params.get('setup_intent_client_secret');

    const handleResult = (intent: PaymentIntent | SetupIntent | undefined) => {
      if (!intent) {
        return;
      }

      setStatus(intent.status || 'error');
      setAmount('amount' in intent ? intent.amount : 0);
      setReference(intent.id);

      if (intent.status === 'succeeded') {
        setTriggerConversion(true);
      }
    };

    setIsSetup(!piSecret && Boolean(siSecret));

    if (piSecret) {
      stripe.retrievePaymentIntent(piSecret).then(({ paymentIntent }) => handleResult(paymentIntent));
    } else if (siSecret) {
      stripe.retrieveSetupIntent(siSecret).then(({ setupIntent }) => handleResult(setupIntent));
    }
  }, [stripe]); // Only runs when stripe instance is ready

  return (
    <div>
      {triggerConversion ? <Conversions amount = {amount} reference = {reference} /> : ''}
      {
        !status ? <div style = {{ textAlign: 'center' }}><CircularProgress /></div> :
        <div style = {{ padding: 20 }}>
          <div style = {{ textAlign: 'center' }}>
            <Typography type='h6'>Subscription details</Typography>
          </div>
          <Paper elevation={3} style = {{ padding: 16, maxWidth: 500, margin: '0 auto' }}>
            <PaymentStatus status = {status} isSetup = {isSetup} />

            <div style={{ marginBottom: 5 }}>
              <Typography type='subtitle2' style = {{ color: theme.text.secondary }}>Amount Paid</Typography>
              <Typography type='body1'>${['succeeded', 'processing'].includes(status) ? (amount / 100).toFixed(2) : '0.00'}</Typography>
            </div>

            <div style={{ marginBottom: 5 }}>
              <Typography type='subtitle2' style = {{ color: theme.text.secondary }}>Reference</Typography>
              <Typography type='body2'>{reference}</Typography>
            </div>
            <div style = {{ textAlign: 'right' }}>
              <Button ink onClick={() => { router.push('/account'); }} title = {'View account'} value = 'view-account' />
            </div>
          </Paper>
        </div>
      }
      <Footer />
    </div>
  );
};

export default Status;
