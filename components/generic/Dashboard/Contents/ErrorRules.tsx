'use client';

import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/dashboard-slice';
import { useClientAPI } from '@/components/clientAPI';
import { IconButton, Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import DeleteIcon from '@esmalley/react-material-icons/Delete';
import { Audit } from '@srating-io/types';

/**
 * The noise rules, with what each one is currently hiding.
 *
 * Counted from the rows already loaded for the list, which is every row the table holds, so no
 * second query is needed to show a rule's weight.
 */
const ErrorRules = ({ bugs }: { bugs: Audit.AuditGui[] }) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const errorRules = useAppSelector((state) => state.dashboardReducer.errorRules);
  const errorsVersion = useAppSelector((state) => state.dashboardReducer.errorsVersion);

  const [removing, setRemoving] = useState<number | null>(null);

  if (!errorRules || 'error' in errorRules) {
    return null;
  }

  const hidden: Record<number, { rows: number; occurrences: number }> = {};

  for (const bug of bugs) {
    if (bug.audit_gui_rule_id) {
      const count = hidden[bug.audit_gui_rule_id] || { rows: 0, occurrences: 0 };
      count.rows++;
      count.occurrences += +bug.occurrences;
      hidden[bug.audit_gui_rule_id] = count;
    }
  }

  const handleRemove = async (audit_gui_rule_id: number) => {
    setRemoving(audit_gui_rule_id);

    const response = await useClientAPI({
      class: 'audit_gui',
      function: 'removeRule',
      arguments: { audit_gui_rule_id },
    });

    setRemoving(null);

    if (response && !response.error) {
      dispatch(setDataKey({ key: 'errorsVersion', value: errorsVersion + 1 }));
    }
  };

  return (
    <Paper title = {`Noise rules (${errorRules.rows.length})`} style = {{ padding: 16, marginTop: 16 }}>
      {
        errorRules.rows.length ?
          errorRules.rows.map((rule) => {
            const count = hidden[rule.audit_gui_rule_id] || { rows: 0, occurrences: 0 };

            return (
              <div key = {rule.audit_gui_rule_id} style = {{ display: 'flex', alignItems: 'center', padding: '8px 0px', borderBottom: `1px solid ${theme.grey[theme.mode === 'dark' ? 800 : 300]}` }}>
                <div style = {{ flex: 1, minWidth: 0 }}>
                  <Typography type = 'body2'>
                    {`${rule.field} contains "${rule.pattern}"${rule.source ? ` · ${rule.source}` : ''}`}
                  </Typography>
                  <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
                    {`${count.rows} errors, ${count.occurrences} occurrences · ${rule.reason}`}
                  </Typography>
                </div>
                <IconButton
                  icon = {<DeleteIcon style = {{ fontSize: 20 }} />}
                  value = {rule.audit_gui_rule_id}
                  title = {removing === rule.audit_gui_rule_id ? 'Removing...' : 'Remove rule; its errors go back to untriaged'}
                  disabled = {removing !== null}
                  onClick = {() => handleRemove(rule.audit_gui_rule_id)}
                />
              </div>
            );
          }) :
          <Typography type = 'body2' style = {{ color: theme.text.secondary }}>
            No rules yet. Open an error and use Ignore similar, or run the triage-errors skill.
          </Typography>
      }
    </Paper>
  );
};

export default ErrorRules;
