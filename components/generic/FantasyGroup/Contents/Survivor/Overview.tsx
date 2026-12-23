'use client';

import { useEffect, useState } from 'react';
import CheckCircleIcon from '@esmalley/react-material-icons/CheckCircle';
import HourglassBottomIcon from '@esmalley/react-material-icons/HourglassBottom';
import InfoOutlinedIcon from '@esmalley/react-material-icons/InfoOutlined';
import { Button, IconButton, Paper, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';
import { Dates } from '@esmalley/ts-utils';
import { Fantasy, General } from '@srating-io/types';
import HelperTeam from '@/components/helpers/Team';
import useCountdown from '@/components/hooks/useCountdown';
import { getSlateLabel } from '@/components/helpers/FantasySlate';
import { getBreakPoint } from '@/components/generic/DateBar';
import AliveHelp from './AliveHelp';

const Deadline = ({ lock_datetime, headingType, onClose }: { lock_datetime: string; headingType: 'h6' | 'body1'; onClose: () => void }) => {
  const theme = useTheme();
  const countdown = useCountdown(lock_datetime);
  const passed = countdown === null;

  useEffect(() => {
    if (passed) {
      onClose();
    }
  }, [passed, onClose]);

  return (
    <>
      <Typography type = {headingType} style = {{ fontWeight: 600, whiteSpace: 'nowrap' }}>{countdown || 'Closed'}</Typography>
      <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
        {Dates.format(Dates.parse(lock_datetime, true), 'D, M jS @ g:i a')}
      </Typography>
    </>
  );
};

/** What this entry has picked for the slate, and how long it has left to change it. */
const Overview = (
  {
    fantasy_slate,
    fantasy_selection,
    games,
    teams,
    locked,
    autoSelect,
    settling,
    revivals,
    alive,
    total,
    hasEntry,
    readOnly,
    hiddenPick,
    eliminated,
    usedCount,
    showUsed,
    onShowUsed,
    onClose,
  }:
  {
    fantasy_slate: Fantasy.FantasySlate;
    fantasy_selection: Fantasy.FantasySelection | null;
    games: General.Games;
    teams: General.Teams;
    locked: boolean;
    /** the league picks for an entry that misses the deadline */
    autoSelect: boolean;
    /** closed, but loaded before that, so a pick made for this entry has not arrived yet */
    settling: boolean;
    /** losses an entry can take before it is out */
    revivals: number;
    /** entries not yet knocked out, of the total */
    alive: number;
    total: number;
    /** false for someone looking in on a league they are not playing */
    hasEntry: boolean;
    /** someone else's entry, so nothing here speaks to the viewer or offers a choice */
    readOnly: boolean;
    /** a rival has picked, and what is withheld until the round closes */
    hiddenPick: boolean;
    /** this entry has been knocked out */
    eliminated: boolean;
    usedCount: number;
    showUsed: boolean;
    onShowUsed: () => void;
    /** the deadline passed while the page was open; the lock itself only broadcasts a minute later */
    onClose: () => void;
  },
) => {
  const theme = useTheme();

  const [helpOpen, setHelpOpen] = useState(false);
  const { width } = useWindowDimensions();
  // smaller on a phone, so the pick and its deadline still fit side by side
  const compact = width < getBreakPoint();
  const headingType = compact ? 'body1' : 'h6';

  const nameOf = (team_id: string | null) => (team_id && teams[team_id] ? new HelperTeam({ team: teams[team_id] }).getName() : 'Unknown');

  let headline = 'No pick yet';
  let detail = autoSelect ? 'Pick a team below, or the best one you have left is picked for you.' : 'Pick a team below before time runs out.';

  if (fantasy_selection) {
    const game = games[fantasy_selection.game_id];

    headline = `${nameOf(fantasy_selection.team_id)} to beat ${nameOf(fantasy_selection.opponent_team_id)}`;
    detail = [
      game ? Dates.format(Dates.parse(game.start_datetime, true), 'D, M jS @ g:i a') : '',
      +fantasy_selection.auto === 1 ? `picked ${readOnly ? 'automatically' : 'for you'}` : '',
    ].filter((value) => !!value).join(' · ');
  } else if (!hasEntry) {
    headline = 'Not playing';
    detail = 'You do not have an entry in this league.';
  } else if (eliminated) {
    headline = 'No pick';
    detail = 'This entry was knocked out.';
  } else if (hiddenPick) {
    headline = 'Pick is in';
    detail = locked ? 'Showing it in a moment.' : 'Hidden until picks close.';
  } else if (settling && autoSelect) {
    headline = readOnly ? 'Being picked' : 'Picking for you';
    detail = `Time ran out, so the best team ${readOnly ? 'this entry has' : 'you have'} left is being picked.`;
  } else if (locked) {
    headline = 'No pick';
    detail = 'This one closed without a pick.';
  } else if (readOnly) {
    detail = 'There is still time to choose.';
  }

  const labelStyle: React.CSSProperties = { display: 'block', color: theme.text.secondary, lineHeight: 'initial' };

  return (
    <Paper title = {getSlateLabel(fantasy_slate)} style = {{ padding: compact ? '10px 10px 4px 10px' : 16 }}>
      <div style = {{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
        <div style = {{ minWidth: 0 }}>
          <Typography type = 'overline' style = {labelStyle}>{readOnly ? 'Pick' : 'Your pick'}</Typography>
          <div style = {{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {
              fantasy_selection || hiddenPick
                ? <CheckCircleIcon style = {{ flexShrink: 0, fontSize: 20, color: theme.success.main }} />
                : <HourglassBottomIcon style = {{ flexShrink: 0, fontSize: 20, color: locked ? theme.text.secondary : theme.warning.main }} />
            }
            <Typography type = {headingType} style = {{ fontWeight: 600 }}>{headline}</Typography>
          </div>
          <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{detail}</Typography>
        </div>
        <div style = {{ flexShrink: 0 }}>
          <Typography type = 'overline' style = {labelStyle}>{locked ? 'Picks' : 'Pick closes in'}</Typography>
          {
            locked || !fantasy_slate.lock_datetime
              ? <Typography type = {headingType} style = {{ fontWeight: 600 }}>{locked ? 'Closed' : 'TBD'}</Typography>
              : <Deadline key = {fantasy_slate.fantasy_slate_id} lock_datetime = {fantasy_slate.lock_datetime} headingType = {headingType} onClose = {onClose} />
          }
        </div>
      </div>
      <div style = {{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: compact ? 0 : 8 }}>
        <div style = {{ display: 'flex', alignItems: 'center' }}>
          <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
            {`${alive} of ${total} still alive${eliminated ? ` · ${readOnly ? 'this' : 'your'} entry is out` : ''}`}
          </Typography>
          <IconButton
            value = 'alive-help'
            aria-label = 'What still alive means'
            icon = {<InfoOutlinedIcon style = {{ fontSize: 18, color: theme.text.secondary }} />}
            onClick = {() => setHelpOpen(true)}
          />
        </div>
        {
          // the run below already names a rival's
          readOnly ? '' : (
            <Button
              value = 'used'
              title = {`${showUsed ? 'Hide' : 'Show'} teams used (${usedCount})`}
              ink
              containerStyle = {{ marginLeft: 'auto' }}
              onClick = {onShowUsed}
            />
          )
        }
      </div>
      {
        helpOpen
          ? <AliveHelp alive = {alive} total = {total} revivals = {revivals} autoSelect = {autoSelect} onClose = {() => setHelpOpen(false)} />
          : ''
      }
    </Paper>
  );
};

export default Overview;
