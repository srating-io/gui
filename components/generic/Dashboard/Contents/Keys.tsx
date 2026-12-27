'use client';

import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/dashboard-slice';
import { Button, useTheme } from '@esmalley/react-material-ui';
import AddIcon from '@esmalley/react-material-icons/Add';
import VpnKeyIcon from '@esmalley/react-material-icons/VpnKey';
import RankTable from '@/components/generic/RankTable';
import Panel, { Empty } from '../Panel';
import { getColumns } from '../columns';
import CreateKey from './CreateKey';
import KeysOptions from './KeysOptions';
import RevokeKey from './RevokeKey';
import { Dashboard } from '@srating-io/types';
import { Arithmetic, Dates } from '@esmalley/ts-utils';

/**
 * Every api key, its quota and who owns it.
 *
 * The key itself is never in this list. It is the credential, and nothing this panel answers needs
 * it -- the api copies every other column by name and leaves that one behind. A new bot key is the
 * one exception, and `CreateKey` shows it once.
 *
 * Trial keys, and keys whose subscription ended, are hidden until `KeysOptions` turns them on.
 */

/** Year first, so the column sorts as text the way it reads. See `../columns`. */
const day = (value: string | null): string => {
  if (!value) {
    return '';
  }

  return Dates.format(Dates.parse(value, true), 'Y-m-d');
};

/** Where a key stands against its quota. An unmetered key has no percentage to show. */
const share = (row: Dashboard.DashboardApiKey): number => {
  if (!row.usage_limit) {
    return 0;
  }

  return Arithmetic.round((+(row.usage || 0) / +row.usage_limit) * 100, 2);
};

/** A lapsed trial is still a trial, so exactly one toggle controls each key. */
const isTrial = (row: Dashboard.DashboardApiKey): boolean => row.pricing_type === 'trial';
const isLapsed = (row: Dashboard.DashboardApiKey): boolean => !isTrial(row) && !!row.lapsed;

const plan = (row: Dashboard.DashboardApiKey): string | null => {
  if (row.internal) {
    return 'Internal';
  }

  return row.lapsed ? `${row.pricing_name || 'Unknown'} (lapsed)` : row.pricing_name;
};

const columns = getColumns([
  { id: 'api_key_id', label: 'ID', numeric: true, width: 80 },
  { id: 'username', label: 'Owner', sticky: true, width: 230 },
  { id: 'name', label: 'Name', tooltip: 'What a bot key is for. Customer keys have none.', width: 180 },
  { id: 'pricing_name', label: 'Plan', width: 160 },
  { id: 'pricing_type', label: 'Type', width: 90 },
  { id: 'usage', label: 'Usage', numeric: true, width: 110 },
  { id: 'usage_limit', label: 'Limit', numeric: true, width: 110 },
  {
    id: 'share',
    label: '% used',
    tooltip: 'Usage against the limit. Blank when the key is not metered.',
    numeric: true,
    width: 100,
  },
  {
    id: 'access',
    label: 'Access',
    tooltip: 'Which capability bits are set on the key',
    width: 150,
  },
  {
    id: 'expires',
    label: 'Expires',
    width: 130,
  },
  {
    id: 'last_reset',
    label: 'Last reset',
    width: 130,
  },
  {
    id: 'actions',
    label: 'Actions',
    tooltip: 'Only a bot key can be revoked here',
    width: 100,
  },
]);

/** Which capability bits are set, as words. */
const access = (row: Dashboard.DashboardApiKey): string => {
  const bits: string[] = [];

  if (row.read) {
    bits.push('read');
  }

  if (row.write) {
    bits.push('write');
  }

  if (row.hidden_access) {
    bits.push('hidden');
  }

  return bits.length ? bits.join(', ') : 'none';
};

const displayColumns = [
  'api_key_id',
  'username',
  'name',
  'pricing_name',
  'pricing_type',
  'usage',
  'usage_limit',
  'share',
  'access',
  'expires',
  'last_reset',
  'actions',
];


const Keys = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const [creating, setCreating] = useState(false);
  const [revoking, setRevoking] = useState<Dashboard.DashboardApiKey | null>(null);

  const keys = useAppSelector((state) => state.dashboardReducer.keys);
  const showTrialKeys = useAppSelector((state) => state.dashboardReducer.showTrialKeys);
  const showLapsedKeys = useAppSelector((state) => state.dashboardReducer.showLapsedKeys);

  if (!keys || 'error' in keys) {
    return <Empty message = 'Nothing to show yet.' />;
  }

  const data = keys as Exclude<Dashboard.apiKeysResults, { error: string }>;

  const setRows = (updated: Dashboard.DashboardApiKey[]) => {
    dispatch(setDataKey({ key: 'keys', value: { ...data, rows: updated } }));
  };

  const handleCreated = (row: Dashboard.DashboardApiKey) => {
    setRows([...data.rows, row]);
  };

  const handleRevoked = (api_key_id: number) => {
    setRevoking(null);
    setRows(data.rows.filter((row) => row.api_key_id !== api_key_id));
  };

  const visible = data.rows.filter((key) => (
    (showTrialKeys || !isTrial(key)) &&
    (showLapsedKeys || !isLapsed(key))
  ));

  const rows = visible.map((key) => ({
    api_key_id: key.api_key_id,
    username: key.username,
    name: key.name,
    pricing_name: plan(key),
    pricing_type: key.pricing_type,
    usage: key.usage,
    usage_limit: key.usage_limit,
    share: key.usage_limit ? share(key) : 0,
    access: access(key),
    // a calendar day, not a moment, so shifting it to the viewer's timezone would show the day before
    expires: key.expires ? key.expires.slice(0, 10) : '',
    last_reset: day(key.last_reset),
    actions: key.internal ? <Button title = 'Revoke' value = 'revoke' ink buttonStyle = {{ color: theme.error.main }} onClick = {() => setRevoking(key)} /> : '',
  }));

  const action = (
    <>
      <Button
        title = 'Create key'
        value = 'create'
        ink
        startIcon = {<AddIcon style = {{ fontSize: 20 }} />}
        onClick = {() => setCreating(true)}
      />
      <KeysOptions trials = {data.rows.filter(isTrial).length} lapsed = {data.rows.filter(isLapsed).length} />
    </>
  );

  const title = data.rows.length > rows.length ?
    `API keys (${rows.length} of ${data.rows.length})` :
    `API keys (${data.rows.length})`;

  return (
    <Panel
      paper = {false}
      action = {action}
      icon = {<VpnKeyIcon style = {{ color: theme.warning.main, fontSize: 24 }} />}
      title = {title}
    >
      {
        rows.length ?
          <RankTable
            rows = {rows}
            columns = {columns}
            displayColumns = {displayColumns}
            rowKey = 'api_key_id'
            defaultSortOrder = 'desc'
            defaultSortOrderBy = 'share'
            defaultEmpty = ''
            sessionStorageKey = 'dashboard_keys'
          />
          : <Empty message = {data.rows.length ? 'Every key is hidden. Show them from the options menu.' : 'No api keys.'} />
      }
      {creating ? <CreateKey onCreated = {handleCreated} onClose = {() => setCreating(false)} /> : ''}
      {revoking ? <RevokeKey apiKey = {revoking} onRevoked = {handleRevoked} onClose = {() => setRevoking(null)} /> : ''}
    </Panel>
  );
};

export default Keys;
