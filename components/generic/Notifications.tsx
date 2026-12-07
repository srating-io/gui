'use client';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import React, { useState } from 'react';

import CheckIcon from '@esmalley/react-material-icons/Check';
import CloseIcon from '@esmalley/react-material-icons/Close';
import NotificationsIcon from '@esmalley/react-material-icons/Notifications';
import NotificationsNoneIcon from '@esmalley/react-material-icons/NotificationsNone';
import AccountCircleIcon from '@esmalley/react-material-icons/AccountCircle';
import EmojiEventsIcon from '@esmalley/react-material-icons/EmojiEvents';
import { TERMINOLOGY_ID } from '@srating-io/common';
import { Auth } from '@srating-io/types';
import { useNavigation } from '../hooks/useNavigation';
import { useClientAPI } from '../clientAPI';
import { setDataKey } from '@/redux/features/user-slice';
import Blank from './Blank';
import { getModeColor, getModeIcon } from './Fantasy/Contents/Home/modeIcons';
import { Dates, Style, toast } from '@esmalley/ts-utils';
import { Button, IconButton, Modal, Tab, Typography, useTheme } from '@esmalley/react-material-ui';


// the server writes these but common does not name them yet
const DRAFT_15_MINS = '0ea024ad-1723-11f1-83c5-364267e8f82b';
const LEAGUE_ENDED = '0d6f3d7f-1655-11f1-83c5-364267e8f82b';

const SURVIVOR_TYPES: string[] = [
  TERMINOLOGY_ID.NOTIFICATION_TYPE.SURVIVOR_SELECTION_DUE,
  TERMINOLOGY_ID.NOTIFICATION_TYPE.SURVIVOR_SLATE_RESOLVED,
  TERMINOLOGY_ID.NOTIFICATION_TYPE.SURVIVOR_ELIMINATED,
];

const DRAFT_TYPES: string[] = [TERMINOLOGY_ID.NOTIFICATION_TYPE.DRAFT_24_HOURS, DRAFT_15_MINS];

const DAY_MS = 24 * 60 * 60 * 1000;

const getStartOfDay = (date: Date): number => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** Recent rows read better relative, but "45d ago" says less than the date. */
const formatWhen = (date: Date): string => (Date.now() - date.getTime() < 7 * DAY_MS ? Dates.fromNow(date) : Dates.format(date, 'M j'));

const Notifications = (
  {
    open,
    closeHandler,
  } :
  {
    open: boolean;
    closeHandler: () => void;
  },
) => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const theme = useTheme();

  const user = useAppSelector((state) => state.userReducer.user) || {};
  const notifications: Auth.Notifications = useAppSelector((state) => state.userReducer.notifications) || {};

  const [viewCleared, setViewCleared] = useState(false);
  const [requested, setRequested] = useState(false);

  const dividerColor = theme.grey[theme.mode === 'dark' ? 800 : 300];

  const sorted = Object.values(notifications)
    .map((row) => ({ row, date: Dates.parse(row.date_of_entry, true) }))
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  const active = sorted.filter(({ row }) => !+row.cleared);
  const cleared = sorted.filter(({ row }) => +row.cleared);
  const rows = viewCleared ? cleared : active;


  const clear = (notification_ids: string[]): Promise<boolean> => {
    if (requested || !notification_ids.length) {
      return Promise.resolve(false);
    }

    setRequested(true);

    return useClientAPI({
      class: 'notification',
      function: 'clear',
      arguments: {
        notification_id: notification_ids,
      },
    }).then((response) => {
      if (!response || response.error) {
        toast.error((response && response.error) || 'Could not update notifications');
        return false;
      }

      // clear returns only the rows it touched, so merge rather than replace the rest
      dispatch(setDataKey({ key: 'notifications', value: { ...notifications, ...response } }));
      return true;
    }).catch(() => {
      toast.error('Could not update notifications');
      return false;
    }).finally(() => {
      setRequested(false);
    });
  };

  /** Where a row leads, or null when there is nothing to open. */
  const getOpener = (row: Auth.Notification): (() => void) | null => {
    if (
      row.id &&
      ['fantasy_group', 'fantasy_entry'].includes(row.table) &&
      row.table in navigation
    ) {
      return () => navigation[row.table](`/${row.table}/${row.id}`);
    }

    if (row.table === 'user' && row.id === user.user_id) {
      return () => navigation.user('/account?view=settings');
    }

    return null;
  };

  const getIcon = (row: Auth.Notification): React.JSX.Element => {
    const iconStyle = { fontSize: 22 };

    if (SURVIVOR_TYPES.includes(row.notification_type_terminology_id)) {
      const Icon = getModeIcon('survivor');
      return <Icon style = {{ ...iconStyle, color: getModeColor(theme, 'survivor') }} />;
    }

    if (DRAFT_TYPES.includes(row.notification_type_terminology_id)) {
      const Icon = getModeIcon('draft');
      return <Icon style = {{ ...iconStyle, color: getModeColor(theme, 'draft') }} />;
    }

    if (row.notification_type_terminology_id === LEAGUE_ENDED) {
      return <EmojiEventsIcon style = {{ ...iconStyle, color: theme.warning.main }} />;
    }

    if (row.table === 'user') {
      return <AccountCircleIcon style = {{ ...iconStyle, color: theme.info.main }} />;
    }

    return <NotificationsIcon style = {{ ...iconStyle, color: theme.text.secondary }} />;
  };


  const rowStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    padding: '10px 16px',
    borderBottom: `1px solid ${dividerColor}`,
  };

  const clickableRowStyle = {
    ...rowStyle,
    cursor: 'pointer',
    '&:hover': {
      backgroundColor: theme.action.hover,
    },
  };

  const getRow = ({ row, date }: { row: Auth.Notification; date: Date }) => {
    const opener = getOpener(row);

    const handleOpen = () => {
      if (!opener) {
        return;
      }

      // opening it is reading it
      if (!+row.cleared) {
        clear([row.notification_id]);
      }

      opener();
      closeHandler();
    };

    return (
      <div
        key = {row.notification_id}
        className = {Style.getStyleClassName(opener ? clickableRowStyle : rowStyle)}
        onClick = {opener ? handleOpen : undefined}
      >
        <div style = {{ display: 'flex', paddingTop: 2 }}>{getIcon(row)}</div>
        <div style = {{ flex: 1, minWidth: 0 }}>
          <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
            <Typography type = 'body1' style = {{ fontWeight: +row.cleared ? 400 : 600 }}>{row.title}</Typography>
            <span title = {Dates.format(date, 'M jS, g:i a')} style = {{ flexShrink: 0 }}>
              <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{formatWhen(date)}</Typography>
            </span>
          </div>
          {row.message ? <Typography type = 'body2' style = {{ color: theme.text.secondary }}>{row.message}</Typography> : ''}
        </div>
        {
          +row.cleared ? '' :
          <IconButton
            value = 'mark-read'
            title = 'Mark as read'
            icon = {<CheckIcon style = {{ fontSize: 20, color: theme.text.secondary }} />}
            onClick = {(e) => {
              e.stopPropagation();
              clear([row.notification_id]);
            }}
          />
        }
      </div>
    );
  };


  // Today, Yesterday, then everything older, newest first within each
  const groups: { title: string; items: typeof rows }[] = [];
  const startOfToday = getStartOfDay(new Date());

  const getGroupTitle = (date: Date): string => {
    const start = getStartOfDay(date);

    if (start >= startOfToday) {
      return 'Today';
    }

    return start >= startOfToday - DAY_MS ? 'Yesterday' : 'Earlier';
  };

  for (const item of rows) {
    const title = getGroupTitle(item.date);
    const last = groups[groups.length - 1];

    if (last && last.title === title) {
      last.items.push(item);
    } else {
      groups.push({ title, items: [item] });
    }
  }

  const contents = groups.length ? groups.map((group) => (
    <div key = {group.title}>
      <div style = {{ padding: '12px 16px 4px 16px' }}>
        <Typography type = 'overline' style = {{ color: theme.text.secondary }}>{group.title}</Typography>
      </div>
      {group.items.map(getRow)}
    </div>
  )) : (
    <Blank
      text = {viewCleared ? 'No cleared notifications' : 'You\'re all caught up'}
      icon = {<NotificationsNoneIcon style = {{ color: theme.text.secondary }} />}
    />
  );


  return (
    <Modal
      open = {open}
      onClose = {closeHandler}
      paperStyle = {{
        width: 480,
        minWidth: 0,
        maxWidth: 'calc(100vw - 20px)',
        maxHeight: 'calc(100vh - 40px)',
        padding: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div style = {{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 8px 0px 16px' }}>
        <Typography type = 'h6'>Notifications</Typography>
        <div style = {{ display: 'flex', alignItems: 'center' }}>
          {
            !viewCleared && active.length ?
            <Button
              ink
              value = 'mark-all-read'
              title = 'Mark all read'
              disabled = {requested}
              onClick = {() => clear(active.map(({ row }) => row.notification_id))}
            /> : ''
          }
          <IconButton value = 'close' title = 'Close' icon = {<CloseIcon />} onClick = {() => closeHandler()} />
        </div>
      </div>
      <div style = {{ display: 'flex', padding: '0px 8px', borderBottom: `1px solid ${dividerColor}` }}>
        <Tab
          title = {active.length ? `Active (${active.length})` : 'Active'}
          value = 'active'
          selected = {!viewCleared}
          onClick = {() => setViewCleared(false)}
        />
        <Tab
          title = 'Cleared'
          value = 'cleared'
          selected = {viewCleared}
          onClick = {() => setViewCleared(true)}
        />
      </div>
      <div style = {{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
        {contents}
      </div>
    </Modal>
  );
};

export default Notifications;
