'use client';

import { useState } from 'react';
import { Button, Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import { getSlateLabel } from '@/components/helpers/FantasySlate';
import CheckCircleIcon from '@esmalley/react-material-icons/CheckCircle';
import HourglassBottomIcon from '@esmalley/react-material-icons/HourglassBottom';
import Deadline from '../Survivor/Deadline';
import Run from '../Survivor/Run';
import { OpenRound } from './useOpenRound';

/**
 * The way into the survivor room, where the user's entries stand, and what they still owe this round.
 * Their history takes the card over rather than opening on top of it.
 *
 * It exists because the only other route in is an action inside the How it works card, and that
 * card can be dismissed -- which would leave the game itself reachable by typed url only.
 */
const SurvivorStatus = ({ round }: { round: OpenRound }) => {
  const {
    own, runs, fantasy_slate, closed, onClose, todo, needsPick,
  } = round;
  const theme = useTheme();
  const navigation = useNavigation();
  const [historyOpen, setHistoryOpen] = useState(false);

  const fantasy_group = useAppSelector((state) => state.fantasyGroupReducer.fantasy_group);
  const fantasy_entrys = useAppSelector((state) => state.fantasyGroupReducer.fantasy_entrys);

  const all = Object.values(fantasy_entrys || {});
  const alive = all.filter((row) => +row.eliminated === 0).length;

  // Across all of this user's entries, not just the first one. Holding several is ordinary, and
  // "your entry is out" on the strength of one of three was simply wrong.
  const own_alive = own.filter((row) => +row.eliminated === 0).length;
  const mine = own.length ? own[0] : null;
  const out = own.length > 0 && own_alive === 0;

  const describe = (row: typeof todo[number]): string => {
    if (row.picked === null) {
      return row.fantasy_entry.fantasy_entry_id in runs ? 'Could not check this pick' : 'Checking...';
    }

    if (row.picked) {
      return `${row.teamName} to win`;
    }

    if (closed) {
      return +fantasy_group.auto_select === 1 ? 'Being picked for you' : 'Closed without a pick';
    }

    return 'Needs a pick';
  };

  const labelStyle: React.CSSProperties = { display: 'block', color: theme.text.secondary, lineHeight: 'initial' };

  let selectionTitle = 'View rounds';

  if (!out && mine && !closed) {
    selectionTitle = fantasy_slate && !needsPick ? 'Change selection' : 'Make a selection';
  }

  if (historyOpen && mine) {
    return (
      <Paper style = {{ padding: 16 }}>
        <Typography type = 'h6'>Your history</Typography>
        {own.map((row) => (
          <div key = {row.fantasy_entry_id} style = {{ marginTop: 12 }}>
            <Run fantasy_entry = {row} data = {runs[row.fantasy_entry_id]} title = {row.name} />
          </div>
        ))}
        <div style = {{ textAlign: 'right', marginTop: 10 }}>
          <Button ink value = 'status' title = 'Back' onClick = {() => setHistoryOpen(false)} />
        </div>
      </Paper>
    );
  }

  return (
    <Paper style = {{ padding: 16 }}>
      <Typography type = 'h6'>Survivor</Typography>
      <Typography type = 'body1'>
        {all.length ? `${alive} of ${all.length} entries still alive` : 'No entries yet'}
      </Typography>
      {
        mine
          ? (
            <Typography type = 'caption' style = {{ color: out ? theme.text.secondary : undefined }}>
              {
                out
                  ? `${own.length === 1 ? 'Your entry is' : 'All of your entries are'} out. You can still follow the rest of the field.`
                  : `${own.length === 1 ? 'Your entry is' : `${own_alive} of your ${own.length} entries are`} still alive.`
              }
            </Typography>
          )
          : <Typography type = 'caption' style = {{ color: theme.text.secondary }}>Create an entry to play.</Typography>
      }
      {
        fantasy_slate ? (
          <div style = {{ display: 'flex', justifyContent: 'space-between', gap: 16, marginTop: 12 }}>
            <div style = {{ minWidth: 0 }}>
              <Typography type = 'overline' style = {labelStyle}>{getSlateLabel(fantasy_slate)}</Typography>
              {todo.map((row) => (
                <div key = {row.fantasy_entry.fantasy_entry_id} style = {{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                  {
                    row.picked
                      ? <CheckCircleIcon style = {{ flexShrink: 0, fontSize: 18, color: theme.success.main }} />
                      : <HourglassBottomIcon style = {{ flexShrink: 0, fontSize: 18, color: closed ? theme.text.secondary : theme.warning.main }} />
                  }
                  <Typography type = 'body1'>{own.length > 1 ? `${row.fantasy_entry.name}: ${describe(row)}` : describe(row)}</Typography>
                </div>
              ))}
              {
                needsPick && +fantasy_group.auto_select === 1
                  ? <Typography type = 'caption' style = {{ color: theme.text.secondary }}>Miss the deadline and the best team left is picked for you.</Typography>
                  : ''
              }
            </div>
            <div style = {{ flexShrink: 0 }}>
              <Typography type = 'overline' style = {labelStyle}>{closed ? 'Picks' : 'Pick closes in'}</Typography>
              {
                closed || !fantasy_slate.lock_datetime
                  ? <Typography type = 'body1' style = {{ fontWeight: 600 }}>{closed ? 'Closed' : 'TBD'}</Typography>
                  : <Deadline key = {fantasy_slate.fantasy_slate_id} lock_datetime = {fantasy_slate.lock_datetime} headingType = 'body1' onClose = {onClose} />
              }
            </div>
          </div>
        ) : ''
      }
      <div style = {{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8, marginTop: 10 }}>
        {mine ? <Button ink value = 'history' title = 'View history' onClick = {() => setHistoryOpen(true)} /> : ''}
        <Button
          ink
          value = 'survivor'
          title = {selectionTitle}
          onClick = {() => navigation.fantasyGroupView({ view: 'survivor' })}
        />
      </div>
    </Paper>
  );
};

export default SurvivorStatus;
