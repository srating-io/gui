'use client';

import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/dashboard-slice';
import { useClientAPI } from '@/components/clientAPI';
import {
  Button, Columns, IconButton, Inputs, Paper, Select, Slab, TextInput, Typography, useTheme,
} from '@esmalley/react-material-ui';
import BugReportIcon from '@esmalley/react-material-icons/BugReport';
import { Empty, innerBreakPoint } from '../Panel';
import { Dates } from '@esmalley/ts-utils';
import CheckIcon from '@esmalley/react-material-icons/Check';
import UndoIcon from '@esmalley/react-material-icons/Undo';
import VolumeOffIcon from '@esmalley/react-material-icons/VolumeOff';
import FilterAltIcon from '@esmalley/react-material-icons/FilterAlt';
import { Audit } from '@srating-io/types';

/**
 * One bug in full.
 *
 * The three big fields are shown as preformatted text rather than parsed into anything: a stack is
 * read, not queried, and the `state` snapshot is whatever shape the slice had at the moment it
 * broke. `json_context` only exists on a server render error, and `state` only on one caught by the
 * global boundary, so both are conditional.
 */

/**
 * The request context, ready for a `pre`.
 *
 * It arrives as an object rather than as text -- `audit_gui.detail` reads through the generic api
 * path, which parses every `json_` column on the way out -- so it is indented here, which is the
 * one part of this panel worth reading as structure rather than as a line.
 *
 * A string is still handled: a row written before the api validated this column can hold text that
 * never parsed, and the api hands those back untouched rather than failing the whole read.
 */
const context = (value: unknown): string => (
  typeof value === 'string' ? value : JSON.stringify(value, null, 2)
);

const when = (value: string | null): string => {
  if (!value) {
    return '';
  }

  return Dates.format(Dates.parse(value, true), 'M jS Y g:i a');
};

/**
 * A long, unwrapped blob. `pre` keeps a stack's own line breaks, which is the entire point of
 * looking at one, and the scroll is horizontal so a long frame does not reflow the page.
 */
const Blob = ({ title, body }: { title: string, body: string }) => {
  const theme = useTheme();

  return (
    <div style = {{ marginTop: 16 }}>
      <Typography type = 'subtitle2' style = {{ color: theme.text.secondary }}>{title}</Typography>
      <pre style = {{
        margin: '4px 0px 0px 0px',
        padding: 12,
        maxHeight: 360,
        overflow: 'auto',
        fontSize: 12,
        lineHeight: 1.5,
        backgroundColor: theme.background.main,
        border: `1px solid ${theme.grey[theme.mode === 'dark' ? 800 : 300]}`,
        borderRadius: 4,
        color: theme.text.primary,
      }}>{body}</pre>
    </div>
  );
};


/**
 * A starting pattern for "Ignore similar": the first long literal run of the message.
 *
 * A rule is a plain substring, so ids, numbers, urls and quoted values have to be cut around rather
 * than stripped out, or the pattern would match nothing. The `class:function()` prefix clientAPI adds
 * goes too, so one rule covers the same failure on every call. The opening words usually name the
 * error, so they win over a longer tail when they are long enough to be specific.
 */
const suggestPattern = (message: string | null): string => {
  const pieces = (message || '')
    .replace(/^\w+:\w+\(\)\s*/, '')
    .split(/https?:\/\/\S+|"[^"]*"|'[^']*'|`[^`]*`|[0-9a-f]{8,}|\d+/i)
    .map((piece) => piece.trim());

  const first = pieces.find((piece) => piece.length >= 12);
  const longest = pieces.reduce((best, piece) => (piece.length > best.length ? piece : best), '');

  return (first || longest).slice(0, 255);
};

const FIELDS: Audit.AuditGuiRuleField[] = ['message', 'name', 'stack', 'route', 'user_agent'];

/**
 * Turns this error into a noise rule. The server tags every open untriaged row the rule matches,
 * this one included when it does, and every later release's copy as it arrives.
 */
const IgnoreSimilar = ({ row, onDone }: { row: Audit.AuditGui, onDone: (message: string) => void }) => {
  const theme = useTheme();
  const inputHandler = new Inputs();

  const [field, setField] = useState<Audit.AuditGuiRuleField>('message');
  const [pattern, setPattern] = useState(suggestPattern(row.message));
  const [scope, setScope] = useState(row.source);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setError('');

    const response = await useClientAPI({
      class: 'audit_gui',
      function: 'addRule',
      arguments: { field, pattern, reason, source: scope || null },
    });

    setSaving(false);

    if (!response || response.error) {
      setError(String(response?.error || 'Could not add the rule'));
      return;
    }

    onDone(`Rule added; it hid ${response.tagged} open error${response.tagged === 1 ? '' : 's'}.`);
  };

  return (
    <Paper title = 'Ignore similar errors' style = {{ padding: 16, marginBottom: 16 }}>
      <Columns numberOfColumns={2} breakPoint = {innerBreakPoint}>
        <Select
          inputHandler={inputHandler}
          label = 'Match on'
          value = {field}
          options = {FIELDS.map((value) => ({ value, label: value }))}
          onChange = {(value) => setField(value as Audit.AuditGuiRuleField)}
        />
        <Select
          inputHandler={inputHandler}
          label = 'Source'
          value = {scope}
          options = {[
            { value: row.source, label: `Only ${row.source}` },
            { value: '', label: 'Any source' },
          ]}
          onChange = {(value) => setScope(String(value))}
        />
      </Columns>
      <TextInput
        inputHandler={inputHandler}
        label = 'Contains (case-insensitive, at least 3 characters)'
        value = {pattern}
        variant = 'standard'
        onChange = {(value) => setPattern(String(value))}
      />
      <TextInput
        inputHandler={inputHandler}
        label = 'Why this is not our bug'
        value = {reason}
        variant = 'standard'
        onChange = {(value) => setReason(String(value))}
      />
      {error ? <Typography type = 'caption' style = {{ color: theme.error.main }}>{error}</Typography> : ''}
      <div style = {{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
        <Button
          title = {saving ? 'Saving...' : 'Add rule'}
          value = 'add'
          disabled = {saving || pattern.trim().length < 3 || !reason.trim()}
          onClick = {handleSave}
        />
      </div>
    </Paper>
  );
};


const ErrorDetail = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const row = useAppSelector((state) => state.dashboardReducer.errorDetail);

  const [saving, setSaving] = useState(false);
  const [ignoring, setIgnoring] = useState(false);
  const [notice, setNotice] = useState('');

  if (!row) {
    return <Empty message = 'That error is not there any more.' />;
  }

  const triage = row.triage || 'new';

  const handleTriage = async (next: Audit.AuditGuiTriage) => {
    setSaving(true);

    const response = await useClientAPI({
      class: 'audit_gui',
      function: 'triage',
      arguments: {
        audit_gui_id: row.audit_gui_id,
        triage: next,
        triage_note: row.triage_note || null,
      },
    });

    setSaving(false);

    if (!response || response.error) {
      return;
    }

    dispatch(setDataKey({ key: 'errorDetail', value: { ...row, triage: response.triage, audit_gui_rule_id: null } }));
    dispatch(setDataKey({ key: 'errors', value: null }));
  };

  const handleIgnored = async (message: string) => {
    setIgnoring(false);
    setNotice(message);

    // the rule may have tagged this row too, so read it back rather than guess. Not through the
    // loader: its loading flag swaps the whole panel out, which would drop the notice above
    const fresh = await useClientAPI({ class: 'audit_gui', function: 'get', arguments: { audit_gui_id: row.audit_gui_id } });

    if (fresh && !fresh.error && fresh.audit_gui_id) {
      dispatch(setDataKey({ key: 'errorDetail', value: fresh }));
    }

    // the list and the rules refetch on the way back, when audit_gui_id changes
    dispatch(setDataKey({ key: 'errors', value: null }));
  };

  const handleResolve = async () => {
    setSaving(true);

    const response = await useClientAPI({
      class: 'audit_gui',
      function: 'resolve',
      arguments: {
        audit_gui_id: row.audit_gui_id,
        resolved: row.resolved ? 0 : 1,
      },
    });

    setSaving(false);

    if (!response || response.error) {
      return;
    }

    // reflect it locally rather than refetching the row for one flag
    dispatch(setDataKey({ key: 'errorDetail', value: { ...row, resolved: response.resolved } }));
    // the list is now stale, so drop it and let the loader fetch again on the way back
    dispatch(setDataKey({ key: 'errors', value: null }));
  };

  const resolveTitle = (() => {
    if (saving) {
      return 'Saving...';
    }

    return row.resolved ? 'Reopen' : 'Resolve';
  })();

  const actions = [
      <IconButton
        icon = {<BugReportIcon style = {{ fontSize: 24 }} />}
        type = 'circle'
        title = {triage === 'bug' ? 'Back to untriaged' : 'Mark as a real bug'}
        value = 'bug'
        onClick = {() => handleTriage(triage === 'bug' ? 'new' : 'bug')}
        disabled = {saving}
      />,
      <IconButton
        icon = {<VolumeOffIcon style = {{ fontSize: 24 }} />}
        type = 'circle'
        title = {triage === 'noise' ? 'Back to untriaged' : 'Mark as noise (this release only)'}
        value = 'noise'
        onClick = {() => handleTriage(triage === 'noise' ? 'new' : 'noise')}
        disabled = {saving}
      />,
      <IconButton
        icon = {<FilterAltIcon style = {{ fontSize: 24 }} />}
        type = 'circle'
        title = 'Ignore similar errors in every release'
        value = 'ignore'
        onClick = {() => setIgnoring(!ignoring)}
        disabled = {saving}
      />,
      <IconButton
        icon = {row.resolved ? <UndoIcon style = {{ fontSize: 24 }} /> : <CheckIcon style = {{ fontSize: 24 }} />}
        type = 'circle'
        title = {resolveTitle}
        value = 'resolve'
        onClick = {handleResolve}
        disabled = {saving}
      />,
  ];

  return (
    <>
    {ignoring ? <IgnoreSimilar row = {row} onDone = {handleIgnored} /> : ''}
    <Paper
      buttons={actions}
      titleIcon = {<BugReportIcon style = {{ color: theme.error.main, fontSize: 24 }} />}
      title = {row.name || 'Error'}
      style = {{ padding: 16, marginBottom: 16 }}
    >
      {notice ? <Typography type = 'body2' style = {{ color: theme.text.secondary, marginBottom: 8 }}>{notice}</Typography> : ''}
      <Columns numberOfColumns={3} breakPoint = {innerBreakPoint}>
        <Slab label = 'Occurrences' primary = {String(row.occurrences)} primaryStyle = {{ fontWeight: 600 }} />
        <Slab label = 'State' primary = {row.resolved ? 'Resolved' : 'Open'} />
        <Slab
          label = 'Triage'
          primary = {triage}
          info = {row.audit_gui_rule_id ? `Tagged by noise rule ${row.audit_gui_rule_id}` : 'new, bug or noise'}
        />
        <Slab label = 'Source' primary = {row.source} />
        <Slab label = 'Route' primary = {row.route || '--'} />
        <Slab label = 'Release' primary = {row.release} />
        <Slab label = 'Reference' primary = {row.digest || '--'} info = 'The digest react gave the browser' />
        <Slab label = 'First seen' primary = {when(row.date_of_entry)} />
        <Slab label = 'Last seen' primary = {when(row.last_seen)} />
        <Slab label = 'Fingerprint' primary = {row.fingerprint.slice(0, 12)} info = {row.fingerprint} />
      </Columns>

      {row.triage_note ? <Blob title = 'Triage note' body = {row.triage_note} /> : ''}
      {row.message ? <Blob title = 'Message' body = {row.message} /> : ''}
      {row.stack ? <Blob title = 'Stack' body = {row.stack} /> : ''}
      {row.user_agent ? <Blob title = 'User agent (last report)' body = {row.user_agent} /> : ''}
      {row.state ? <Blob title = 'Redux state at the time' body = {row.state} /> : ''}
      {row.json_context ? <Blob title = 'Request context' body = {context(row.json_context)} /> : ''}
    </Paper>
    </>
  );
};

export default ErrorDetail;
