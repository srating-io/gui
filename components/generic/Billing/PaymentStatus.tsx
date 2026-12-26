'use client';

import { Info, InfoType } from '@esmalley/react-material-ui';


/**
 * What became of a payment, from the status stripe gives its intent.
 */
const PaymentStatus = ({ status, isSetup }: { status: string; isSetup: boolean; }) => {
  let type: InfoType = 'error';
  let message = 'An error occurred. Please try again later.';

  if (status === 'succeeded') {
    type = 'success';
    message = isSetup ? 'Success! Subscription set up.' : 'Success! Payment received.';
  } else if (status === 'processing') {
    type = 'info';
    message = "Payment processing. We'll update you when payment is received.";
  } else if (status === 'requires_payment_method') {
    type = 'warning';
    message = 'Payment failed. Please try another method.';
  }

  return <Info type = {type} style = {{ marginBottom: 10 }}>{message}</Info>;
};

export default PaymentStatus;
