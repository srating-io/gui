'use client';

import { useState } from 'react';
import { Dashboard } from '@srating-io/types';
import { Dates, toast } from '@esmalley/ts-utils';
import {
  Button, DateInput, IconButton, Inputs, Modal, Switch, TextInput, Tooltip, Typography, useTheme,
} from '@esmalley/react-material-ui';
import ContentCopyIcon from '@esmalley/react-material-icons/ContentCopy';
import { useClientAPI } from '@/components/clientAPI';

/** The Basic plan's monthly tokens. */
const defaultLimit = '250000';

/**
 * Makes a key for one of our own bots, then shows it.
 *
 * The api returns the key once. It is held here and never in redux, so mount this only while it is
 * open: unmounting is what forgets it.
 */
const CreateKey = (
  { onCreated, onClose }:
  { onCreated: (row: Dashboard.DashboardApiKey) => void; onClose: () => void; },
) => {
  const theme = useTheme();
  const inputHandler = new Inputs();

  const [name, setName] = useState('');
  const [limit, setLimit] = useState(defaultLimit);
  const [expires, setExpires] = useState<string | null>(null);
  const [read, setRead] = useState(true);
  const [sending, setSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [triggerValidation, setTriggerValidation] = useState(false);
  const [createdKey, setCreatedKey] = useState('');

  const handleCreate = async () => {
    if (sending) {
      return;
    }

    if (inputHandler.getErrors().length) {
      setTriggerValidation(true);
      return;
    }

    setErrorMessage('');
    setSending(true);

    const args: Dashboard.createApiKeyArguments = {
      name,
      usage_limit: +limit,
      read: +read,
      expires,
    };

    const response: Dashboard.createApiKeyResults = await useClientAPI({
      class: 'dashboard',
      function: 'createApiKey',
      arguments: args,
    });

    setSending(false);

    if (!response || 'error' in response) {
      setErrorMessage((response && response.error) || 'Could not create the key.');
      return;
    }

    setCreatedKey(response.key);
    onCreated(response.row);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(createdKey).then(() => {
      toast.success('API key copied.');
    }).catch(() => {
      toast.error('Could not copy. Please copy it manually.');
    });
  };

  // a click outside would lose the key for good, so once it is showing only Done closes this,
  // and a request in flight has to land first
  const handleClose = () => {
    if (!createdKey && !sending) {
      onClose();
    }
  };

  if (createdKey) {
    return (
      <Modal open onClose = {handleClose} showCloseButton = {false} paperStyle = {{ maxWidth: 500 }}>
        <Typography type = 'h6'>API key created</Typography>
        <Typography type = 'body1' style = {{ color: theme.text.secondary, margin: '10px 0px' }}>
          Copy it now. You will not see this again.
        </Typography>
        <div
          style = {{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '4px 4px 4px 10px',
            border: `thin solid ${theme.grey[600]}`,
            borderRadius: 4,
          }}
        >
          <Typography type = 'body1' style = {{ flex: 1, minWidth: 0, fontFamily: 'monospace', wordBreak: 'break-all' }}>{createdKey}</Typography>
          <Tooltip onClickRemove text = 'Copy'>
            <IconButton onClick = {handleCopy} value = 'copy_key' icon = {<ContentCopyIcon style = {{ fontSize: 20 }} />} />
          </Tooltip>
        </div>
        <div style = {{ textAlign: 'right', marginTop: 10 }}>
          <Button title = 'Done' value = 'done' ink onClick = {onClose} />
        </div>
      </Modal>
    );
  }

  return (
    <Modal open onClose = {handleClose} paperStyle = {{ maxWidth: 500 }}>
      <Typography type = 'h6'>Create API key</Typography>
      <Typography type = 'body2' style = {{ color: theme.text.secondary, margin: '10px 0px' }}>
        For our own bots. It has full API access with no subscription, and can not change data.
      </Typography>
      <TextInput
        inputHandler = {inputHandler}
        label = 'Name'
        placeholder = 'What will use it?'
        variant = 'filled'
        required
        maxLength = {255}
        value = {name}
        onChange = {(val) => setName(val as string)}
        triggerValidation = {triggerValidation}
        transformPlaceholder = {false}
      />
      <TextInput
        inputHandler = {inputHandler}
        label = 'Monthly usage limit'
        placeholder = 'Tokens a month'
        variant = 'filled'
        formatter = 'number'
        required
        min = {1}
        max = {4294967295}
        value = {limit}
        onChange = {(val) => setLimit(val as string)}
        triggerValidation = {triggerValidation}
        transformPlaceholder = {false}
      />
      <DateInput
        inputHandler = {inputHandler}
        label = 'Last day it works (optional)'
        placeholder = 'Never expires'
        value = {expires || undefined}
        onChange = {(val) => setExpires(val ? Dates.format(Dates.parse(val as string), 'Y-m-d') : null)}
        triggerValidation = {triggerValidation}
        transformPlaceholder = {false}
      />
      <Switch label = 'Allow bulk reads' labelPlacement = 'start' value = {read} onChange = {setRead} />
      {errorMessage ? <Typography type = 'body2' style = {{ color: theme.error.main }}>{errorMessage}</Typography> : ''}
      <div style = {{ textAlign: 'right', marginTop: 10 }}>
        <Button title = 'Cancel' value = 'cancel' ink disabled = {sending} onClick = {onClose} />
        <Button title = {sending ? 'Creating...' : 'Create'} value = 'create' disabled = {sending} onClick = {handleCreate} />
      </div>
    </Modal>
  );
};

export default CreateKey;
