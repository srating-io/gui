'use client';

import { useState } from 'react';
import KeyboardArrowLeftIcon from '@esmalley/react-material-icons/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@esmalley/react-material-icons/KeyboardArrowRight';
import { Button, Divider, IconButton, LinearProgress, Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { Dates } from '@esmalley/ts-utils';
import Chip from '@/components/generic/Chip';
import { getSlateLabel } from '@/components/helpers/FantasySlate';
import HelperGame from '@/components/helpers/Game';
import Url from '@/components/helpers/Url';
import { useNavigation } from '@/components/hooks/useNavigation';
import useViewEntry from '@/components/hooks/useViewEntry';
import { useAppSelector } from '@/redux/hooks';
import { PickEntry, PickResult, TeamPicks, buildSlatePicks } from './slatePicks';
import useSlatePicks from './useSlatePicks';

const TEAM_LIMIT = 10;
const NAME_LIMIT = 10;

const RESULT_LABEL: Record<PickResult, string> = {
  waiting: 'Waiting',
  live: 'Live',
  won: 'Won',
  lost: 'Lost',
  voided: 'Called off',
};

/** Who picked what each round, by team. The api holds a rival's pick back until the round closes. */
const Picks = () => {
  const theme = useTheme();

  const fantasy_group = useAppSelector((state) => state.fantasyGroupReducer.fantasy_group);
  const fantasy_entrys = useAppSelector((state) => state.fantasyGroupReducer.fantasy_entrys);
  const user_id = useAppSelector((state) => state.userReducer.user.user_id);
  const viewEntry = useViewEntry(fantasy_group);
  const navigation = useNavigation();

  const {
    fantasy_slates, fantasy_slate, data, loaded, failed, retry, previous, next, onSelect,
  } = useSlatePicks();

  // the long lists opened up in full, keyed by round
  const [expanded, setExpanded] = useState<{[key: string]: boolean}>({});

  const secondary: React.CSSProperties = { color: theme.text.secondary };
  const resultColor: Record<PickResult, string> = {
    waiting: theme.text.secondary,
    live: theme.info.main,
    won: theme.success.main,
    lost: theme.error.main,
    voided: theme.text.secondary,
  };

  const getEntryLabel = ({ fantasy_entry, fantasy_selection }: PickEntry): string => {
    const notes = [
      fantasy_entry.user_id === user_id ? 'you' : '',
      +fantasy_selection.auto === 1 ? 'auto' : '',
      +fantasy_selection.revived === 1 ? 'second chance used' : '',
      fantasy_entry.eliminated_fantasy_slate_id === fantasy_selection.fantasy_slate_id ? 'out' : '',
    ].filter((value) => !!value);

    return notes.length ? `${fantasy_entry.name} (${notes.join(', ')})` : fantasy_entry.name;
  };

  const getMatchup = ({ game, teamName, opponentName }: TeamPicks) => {
    const title = `${teamName} to beat ${opponentName}`;

    if (!game) {
      return title;
    }

    const href = Url.game({ organization_id: game.organization_id, game });

    const handleClick = (e: React.MouseEvent) => {
      // let the browser open a new tab or window itself
      if (e.metaKey || e.ctrlKey || e.shiftKey) {
        return;
      }

      e.preventDefault();
      navigation.game(href);
    };

    return <a style = {{ cursor: 'pointer', color: theme.link.primary }} href = {href} onClick = {handleClick}>{title}</a>;
  };

  const getTeamRow = (row: TeamPicks, fantasy_slate_id: string) => {
    const key = `${fantasy_slate_id}-${row.key}`;
    const shown = expanded[key] ? row.picks : row.picks.slice(0, NAME_LIMIT);
    const more = row.picks.length - shown.length;

    return (
      <div style = {{ padding: '8px 0px' }}>
        <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
          <Typography type = 'body1' style = {{ minWidth: 0 }}>{getMatchup(row)}</Typography>
          <Typography type = 'body2' style = {{ flexShrink: 0, fontWeight: 600, color: resultColor[row.result] }}>{[RESULT_LABEL[row.result], row.score].filter((value) => !!value).join(' ')}</Typography>
        </div>
        <Typography type = 'caption' style = {secondary}>
          {[
            `${row.picks.length} ${row.picks.length === 1 ? 'pick' : 'picks'}`,
            row.game && row.result === 'live' ? new HelperGame({ game: row.game }).getTime() : '',
            row.game && row.result === 'waiting' ? Dates.format(Dates.parse(row.game.start_datetime, true), 'D, M jS @ g:i a') : '',
          ].filter((value) => !!value).join(' · ')}
        </Typography>
        <div style = {{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
          {shown.map((pick) => (
            <Chip
              key = {pick.fantasy_selection.fantasy_selection_id}
              title = {getEntryLabel(pick)}
              value = {pick.fantasy_entry.fantasy_entry_id}
              onClick = {() => viewEntry(pick.fantasy_entry.fantasy_entry_id)}
            />
          ))}
          {
            more > 0
              ? <Chip title = {`+${more} more`} value = 'more' onClick = {() => setExpanded({ ...expanded, [key]: true })} />
              : ''
          }
        </div>
      </div>
    );
  };

  const getContents = () => {
    if (failed && !data) {
      return (
        <>
          <Typography type = 'body1' style = {{ ...secondary, marginBottom: 8 }}>Could not load the picks.</Typography>
          <Button title = 'Retry' value = 'retry' onClick = {retry} />
        </>
      );
    }

    if (loaded && !fantasy_slate) {
      return <Typography type = 'body1' style = {secondary}>The first round appears once the schedule for it is known.</Typography>;
    }

    if (!data || !fantasy_slate) {
      return <LinearProgress color = {theme.secondary.main} containerStyle = {{ width: '50%', margin: 'auto' }} />;
    }

    // from the copy the picks came with, so a round that has just locked is not read as empty
    const open = +data.fantasy_slate.locked === 0;
    const { teams, playing, missing } = buildSlatePicks({
      fantasy_slate,
      fantasy_slates,
      fantasy_entrys: fantasy_entrys || {},
      fantasy_selections: data.fantasy_selections,
      games: data.games,
      teams: data.teams,
    });

    const allKey = `${fantasy_slate.fantasy_slate_id}-all`;
    const shown = expanded[allKey] ? teams : teams.slice(0, TEAM_LIMIT);
    const closes = fantasy_slate.lock_datetime ? `, ${Dates.format(Dates.parse(fantasy_slate.lock_datetime, true), 'D, M jS @ g:i a')}` : '';

    return (
      <>
        {
          open ? (
            <div style = {{ marginBottom: teams.length ? 8 : 0 }}>
              <Typography type = 'body1'>{`${playing - missing.length} of ${playing} ${playing === 1 ? 'entry has' : 'entries have'} picked`}</Typography>
              <Typography type = 'caption' style = {secondary}>{`Everyone's picks show here once the round closes${closes}.`}</Typography>
            </div>
          ) : ''
        }
        {shown.map((row, index) => (
          <div key = {row.key}>
            {index > 0 || open ? <Divider /> : ''}
            {getTeamRow(row, fantasy_slate.fantasy_slate_id)}
          </div>
        ))}
        {!open && !teams.length ? <Typography type = 'body1' style = {secondary}>Nobody picked this round.</Typography> : ''}
        {
          !open && teams.length && missing.length ? (
            <>
              <Divider />
              <Typography type = 'body2' style = {{ ...secondary, paddingTop: 8 }}>{`No pick: ${missing.map((row) => row.name).join(', ')}`}</Typography>
            </>
          ) : ''
        }
        {
          teams.length > TEAM_LIMIT ? (
            <div style = {{ textAlign: 'right' }}>
              <Button
                ink
                value = 'view-all'
                title = {expanded[allKey] ? 'Show less' : `View all (${teams.length})`}
                onClick = {() => setExpanded({ ...expanded, [allKey]: !expanded[allKey] })}
              />
            </div>
          ) : ''
        }
      </>
    );
  };

  return (
    <div>
      <div style = {{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <Typography type = 'h6'>Picks</Typography>
        {
          fantasy_slate && loaded ? (
            <div style = {{ display: 'flex', alignItems: 'center' }}>
              <IconButton
                value = 'previous'
                aria-label = 'Previous round'
                disabled = {!previous}
                icon = {<KeyboardArrowLeftIcon style = {{ fontSize: 24 }} />}
                onClick = {() => previous && onSelect(previous.fantasy_slate_id)}
              />
              <Typography type = 'body1' style = {{ textAlign: 'center', minWidth: 90 }}>{getSlateLabel(fantasy_slate)}</Typography>
              <IconButton
                value = 'next'
                aria-label = 'Next round'
                disabled = {!next}
                icon = {<KeyboardArrowRightIcon style = {{ fontSize: 24 }} />}
                onClick = {() => next && onSelect(next.fantasy_slate_id)}
              />
            </div>
          ) : ''
        }
      </div>
      <Paper style = {{ padding: 16 }}>
        {getContents()}
      </Paper>
    </div>
  );
};

export default Picks;
