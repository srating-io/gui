'use client';

import { useState } from 'react';
import { Dashboard } from '@srating-io/types';
import { toast } from '@esmalley/ts-utils';
import {
  Button, Modal, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { useClientAPI } from '@/components/clientAPI';

/** Confirms turning off a bot key. The api refuses any key that is not internal. */
const RevokeKey = (
  { apiKey, onRevoked, onClose }:
  { apiKey: Dashboard.DashboardApiKey; onRevoked: (api_key_id: number) => void; onClose: () => void; },
) => {
  const theme = useTheme();

  const [sending, setSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleRevoke = async () => {
    if (sending) {
      return;
    }

    setErrorMessage('');
    setSending(true);

    const response: Dashboard.revokeApiKeyResults = await useClientAPI({
      class: 'dashboard',
      function: 'revokeApiKey',
      arguments: { api_key_id: apiKey.api_key_id },
    });

    setSending(false);

    if (!response || 'error' in response) {
      setErrorMessage((response && response.error) || 'Could not revoke the key.');
      return;
    }

    toast.success('API key revoked.');
    onRevoked(response.api_key_id);
  };

  return (
    <Modal open onClose = {onClose} paperStyle = {{ maxWidth: 500 }}>
      <Typography type = 'h6'>{`Revoke ${apiKey.name || `key ${apiKey.api_key_id}`}?`}</Typography>
      <Typography type = 'body1' style = {{ color: theme.text.secondary, margin: '10px 0px' }}>
        It stops working immediately. Anything using it will need a new key.
      </Typography>
      {errorMessage ? <Typography type = 'body2' style = {{ color: theme.error.main }}>{errorMessage}</Typography> : ''}
      <div style = {{ textAlign: 'right', marginTop: 10 }}>
        <Button title = 'Back' value = 'back' ink autoFocus disabled = {sending} onClick = {onClose} />
        <Button
          title = {sending ? 'Revoking...' : 'Revoke'}
          value = 'revoke'
          disabled = {sending}
          onClick = {handleRevoke}
          buttonStyle = {{ backgroundColor: theme.error.main }}
        />
      </div>
    </Modal>
  );
};

export default RevokeKey;
