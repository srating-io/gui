'use client';

import { Button, Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { Fantasy } from '@srating-io/types';
import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import { getSlateLabel } from '@/components/helpers/FantasySlate';
import CheckCircleIcon from '@esmalley/react-material-icons/CheckCircle';
import HourglassBottomIcon from '@esmalley/react-material-icons/HourglassBottom';
import Deadline from '../Survivor/Deadline';
import { OpenRound } from './useOpenRound';

/**
 * The way into the survivor room, where the user's entries stand, and what they still owe this round.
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

  const revivals = +fantasy_group.survivor_revivals || 0;

  /** '' in a league without any, since there is nothing to run out of. */
  const getChances = (row: Fantasy.FantasyEntry): string => {
    if (!revivals) {
      return '';
    }

    const left = Math.max(revivals - (+row.revivals_used || 0), 0);

    return `${left || 'no'} second ${left === 1 ? 'chance' : 'chances'} left`;
  };

  // the user's own standing first: the league's count alone read as if it were about their entries
  let standing = 'Create an entry to play.';

  if (out) {
    standing = `${own.length === 1 ? 'Your entry is' : 'All of your entries are'} out. You can still follow the rest of the field.`;
  } else if (mine && own.length === 1) {
    standing = ['Your entry is alive', getChances(mine)].filter((value) => !!value).join(' · ');
  } else if (mine) {
    standing = `${own_alive} of your ${own.length} entries ${own_alive === 1 ? 'is' : 'are'} alive`;
  }

  const labelStyle: React.CSSProperties = { display: 'block', color: theme.text.secondary, lineHeight: 'initial' };

  let selectionTitle = 'View rounds';

  if (!out && mine && !closed) {
    selectionTitle = fantasy_slate && !needsPick ? 'Change selection' : 'Make a selection';
  }

  return (
    <Paper style = {{ padding: 16 }}>
      <Typography type = 'h6'>Survivor</Typography>
      <Typography type = 'body1'>{standing}</Typography>
      {
        all.length
          ? <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{`League: ${alive} of ${all.length} ${all.length === 1 ? 'entry' : 'entries'} still alive`}</Typography>
          : ''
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
                  <div>
                    <Typography type = 'body1'>{own.length > 1 ? `${row.fantasy_entry.name}: ${describe(row)}` : describe(row)}</Typography>
                    {
                      own.length > 1 && revivals
                        ? <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{getChances(row.fantasy_entry)}</Typography>
                        : ''
                    }
                  </div>
                </div>
              ))}
              {
                needsPick && +fantasy_group.auto_select === 1
                  ? <Typography type = 'caption' style = {{ color: theme.text.secondary }}>Miss the deadline and one of your best teams left is picked for you.</Typography>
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
      <div style = {{ textAlign: 'right', marginTop: 10 }}>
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
