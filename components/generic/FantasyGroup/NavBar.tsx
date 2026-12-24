'use client';

import BackButton from '../BackButton';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import SettingsIcon from '@esmalley/react-material-icons/Settings';
import { useState } from 'react';
import { setLoading } from '@/redux/features/loading-slice';
import { setDataKey } from '@/redux/features/fantasy_group-slice';
import { setDataKey as setDisplayDataKey } from '@/redux/features/display-slice';
import HelpOutlineIcon from '@esmalley/react-material-icons/HelpOutline';
import { useClientAPI } from '@/components/clientAPI';
import LockIcon from '@esmalley/react-material-icons/Lock';
import LogoutIcon from '@esmalley/react-material-icons/Logout';
import DeleteIcon from '@esmalley/react-material-icons/Delete';
import EditIcon from '@esmalley/react-material-icons/Edit';
import CheckIcon from '@esmalley/react-material-icons/Check';
import CheckBoxOutlineBlankIcon from '@esmalley/react-material-icons/CheckBoxOutlineBlank';
import EditGroup from './Contents/Home/EditGroup';
import { FantasyGroupLoadData, handleLoad } from './ReduxWrapper';
import FantasyGroupHelper from '@/components/helpers/FantasyGroup';
import Organization from '@/components/helpers/Organization';
import { Objector, Style } from '@esmalley/ts-utils';
import { getMarginTop } from '@/components/generic/DateBar';
import { useNavigation } from '@/components/hooks/useNavigation';
import { Button, IconButton, Menu, MenuOption, Modal, Typography, useTheme } from '@esmalley/react-material-ui';
import { Fantasy } from '@srating-io/types';


const getNavHeaderHeight = () => {
  return 48;
};

export { getNavHeaderHeight };

// holds the back arrow's width on both ends, so the title stays centered on the pages and states
// where BackButton renders nothing -- it hides itself when there is no history to go back to
const backSlotWidth = 40;

type ModalData = {
  title: string;
  message: string;
  button: string;
  action: () => void;
}

type LockResponse = {
  fantasy_group: Fantasy.FantasyGroup;
  fantasy_draft_orders: Fantasy.FantasyDraftOrders;
  error?: string;
}


const NavBar = ({ fantasy_group_id }: { fantasy_group_id: string }) => {
  const naviation = useNavigation();
  const theme = useTheme();

  const [anchor, setAnchor] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [modalData, setModalData] = useState<ModalData>({} as ModalData);
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useAppDispatch();
  const fantasy_group = useAppSelector((state) => state.fantasyGroupReducer.fantasy_group);
  const fantasy_entrys = useAppSelector((state) => state.fantasyGroupReducer.fantasy_entrys);
  const viewing_fantasy_entry_id = useAppSelector((state) => state.fantasyGroupReducer.fantasy_entry_id);
  const user_id = useAppSelector((state) => state.userReducer.user.user_id);
  const isOwner = useAppSelector((state) => state.fantasyGroupReducer.isOwner);
  const view = useAppSelector((state) => state.fantasyGroupReducer.view);
  const hide_used_teams = useAppSelector((state) => state.fantasyGroupReducer.hide_used_teams);
  const fantasyGuideDismissed = useAppSelector((state) => state.displayReducer.fantasyGuideDismissed);
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const path = Organization.getPath({ organizations, organization_id });
  const open = Boolean(anchor);

  const fantasyHelper = new FantasyGroupHelper({ fantasy_group });


  // `top` without `left` leaves a fixed element on its static horizontal position, which starts it
  // at the centered content column rather than the viewport edge
  const divStyle = Objector.extender(
    Style.getNavBar(),
    {
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.background.main,
      padding: '0px 10px',
      height: getNavHeaderHeight(),
      top: getMarginTop(),
      left: 0,
      // the base scrolls for a tab strip; a long league name should ellipsize instead
      overflowX: 'hidden',
    },
  );

  const slotStyle: React.CSSProperties = {
    display: 'flex',
    flex: `0 0 ${backSlotWidth}px`,
  };

  // the slice is shared across leagues, so on a navigation it can still hold the one that was open
  // before -- a blank title costs nothing next to naming the wrong league
  const titleStyle: React.CSSProperties = {
    flex: '1 1 auto',
    minWidth: 0,
    textAlign: 'center',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  };

  const title = fantasy_group.fantasy_group_id === fantasy_group_id ? fantasy_group.name : '';

  const handleOpen = (event) => {
    setAnchor(event.currentTarget);
  };

  const handleClose = () => {
    setAnchor(null);
  };

  const handleLock = () => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);

    dispatch(setLoading(true));

    useClientAPI({
      class: 'fantasy_group',
      function: 'lock',
      arguments: {
        fantasy_group_id: fantasy_group.fantasy_group_id,
      },
    }).then((data: LockResponse) => {
      setIsLoading(false);
      dispatch(setLoading(false));

      if (data && data.error) {
        setModalData({
          title: 'Could not lock group',
          message: data.error,
          button: 'Ok',
          action: () => setModalOpen(false),
        });
      } else {
        dispatch(setDataKey({ key: 'fantasy_group', value: data.fantasy_group }));
        dispatch(setDataKey({ key: 'fantasy_draft_orders', value: data.fantasy_draft_orders }));
        setModalOpen(false);
      }
    }).catch((err) => {
      console.log(err);
      setIsLoading(false);
      dispatch(setLoading(false));
      setModalData({
        title: 'Something went wrong',
        message: 'Please try again.',
        button: 'Ok',
        action: () => setModalOpen(false),
      });
    });
  };


  const handleLeaveGroup = () => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);

    dispatch(setLoading(true));

    useClientAPI({
      class: 'fantasy_group',
      function: 'leave',
      arguments: {
        fantasy_group_id: fantasy_group.fantasy_group_id,
      },
    }).then((data: FantasyGroupLoadData) => {
      setIsLoading(false);
      dispatch(setLoading(false));
      if (data && data.error) {
        setModalData({
          title: 'Could not leave group',
          message: data.error,
          button: 'Ok',
          action: () => setModalOpen(false),
        });
      } else {
        handleLoad({
          dispatch,
          data,
        });
        setModalOpen(false);
      }
    }).catch((err) => {
      console.log(err);
      setIsLoading(false);
      dispatch(setLoading(false));
      setModalData({
        title: 'Something went wrong',
        message: 'Please try again.',
        button: 'Ok',
        action: () => setModalOpen(false),
      });
    });
  };

  const handleDeleteGroup = () => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);

    dispatch(setLoading(true));

    useClientAPI({
      class: 'fantasy_group',
      function: 'remove',
      arguments: {
        fantasy_group_id: fantasy_group.fantasy_group_id,
      },
    }).then((response) => {
      setIsLoading(false);
      dispatch(setLoading(false));

      if (response && response.error) {
        setModalData({
          title: 'Could not delete group',
          message: response.error,
          button: 'Ok',
          action: () => setModalOpen(false),
        });
      }

      if (response === true) {
        setModalOpen(false);
        naviation.fantasy(`/${path}/fantasy`, null, false);
      }
    }).catch((err) => {
      console.log(err);
      setIsLoading(false);
      dispatch(setLoading(false));
      setModalData({
        title: 'Something went wrong',
        message: 'Please try again.',
        button: 'Ok',
        action: () => setModalOpen(false),
      });
    });
  };

  const options: MenuOption[] = [];

  // only offered once it has been dismissed, so the menu does not grow for everyone. first in the
  // list because it is the only harmless entry and does not belong under a delete
  if (fantasy_group.fantasy_group_id in (fantasyGuideDismissed || {})) {
    const remaining = { ...fantasyGuideDismissed };
    delete remaining[fantasy_group.fantasy_group_id];

    options.push({
      value: 'how-it-works',
      label: 'How it works',
      selectable: true,
      onSelect: () => {
        dispatch(setDisplayDataKey({ key: 'fantasyGuideDismissed', value: remaining }));
        handleClose();
      },
      icon: <HelpOutlineIcon style = {{ fontSize: 20 }} />,
    });
  }

  // someone else's entry has no game list to hide them from
  const viewing_fantasy_entry = viewing_fantasy_entry_id ? fantasy_entrys[viewing_fantasy_entry_id] : null;

  if (view === 'survivor' && (!viewing_fantasy_entry || viewing_fantasy_entry.user_id === user_id)) {
    options.push({
      value: 'hide-used',
      label: 'Hide used teams',
      selectable: true,
      onSelect: () => {
        dispatch(setDataKey({ key: 'hide_used_teams', value: !hide_used_teams }));
        handleClose();
      },
      icon: hide_used_teams
        ? <CheckIcon style = {{ color: theme.success.main, fontSize: 20 }} />
        : <CheckBoxOutlineBlankIcon style = {{ color: theme.primary.main, fontSize: 20 }} />,
    });
  }

  const isLocked = !!(fantasy_group.locked || fantasy_group.started || fantasy_group.drafted);

  // once a league has started updateGroup only takes swap settings, which only a draft has
  if (isOwner && !fantasy_group.finished && (!isLocked || fantasyHelper.isDraft())) {
    options.push({
      value: 'edit',
      label: isLocked ? 'Swap settings' : 'Edit league',
      selectable: true,
      onSelect: () => {
        setEditOpen(true);
        handleClose();
      },
      icon: <EditIcon style = {{ fontSize: 20 }} />,
    });
  }

  if (isOwner && !fantasy_group.locked && fantasyHelper.isDraft()) {
    options.push({
      value: 'lock',
      label: 'Lock group',
      selectable: true,
      onSelect: () => {
        setModalOpen(true);
        setModalData({
          title: 'Lock league?',
          message: 'After locking the league, only its swap settings can be changed. People can not join a locked league. This action can not be undone. The draft will be generated and will begin at the configured time.',
          button: 'Confirm',
          action: handleLock,
        });
        handleClose();
      },
      icon: <LockIcon style = {{ fontSize: 20 }} />,
    });
  }

  if (isOwner) {
    // fantasy_group.remove refuses this server side; saying so up front beats a confirm dialog
    // promising deletion followed by an error, and there is no refund flow behind it
    const hasEntries = Object.keys(fantasy_entrys).length > 0;
    const isPaidWithEntries = hasEntries && !!fantasy_group.entry_fee;

    options.push({
      value: 'del',
      label: 'Delete group',
      selectable: true,
      onSelect: () => {
        setModalOpen(true);
        setModalData(
          isPaidWithEntries ?
            {
              title: 'Can not delete this league',
              message: 'People have entered a league with an entry fee, so it can not be deleted. Entry fees are not refundable through the site.',
              button: 'Ok',
              action: () => setModalOpen(false),
            }
            : {
              title: 'Delete group?',
              message: 'Group and all related data will be deleted. This action can not be undone. Are you sure?',
              button: 'Confirm',
              action: handleDeleteGroup,
            },
        );
        handleClose();
      },
      icon: <DeleteIcon style = {{ color: theme.error.main, fontSize: 20 }} />,
    });
  }

  if (!isOwner) {
    options.push({
      value: 'leave',
      label: 'Leave group',
      selectable: true,
      onSelect: () => {
        setModalOpen(true);
        setModalData({
          title: 'Leave group?',
          message: 'After leaving the group, all your entries will be deleted. Any entry fees will not be refunded. You can rejoin the group if it is public or you are invited again. Are you sure?',
          button: 'Confirm',
          action: handleLeaveGroup,
        });
        handleClose();
      },
      icon: <LogoutIcon style = {{ color: theme.error.main, fontSize: 20 }} />,
    });
  }

  return (
    <>
      <div className={Style.getStyleClassName(divStyle)}>
        <div style = {slotStyle}><BackButton /></div>
        <div style = {titleStyle}>
          <Typography type = 'h6' style = {{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</Typography>
        </div>
        <div style = {slotStyle}>
          {
            options.length ?
            <>
              <IconButton
                value = 'settings'
                onClick={handleOpen}
                icon = {<SettingsIcon style = {{ fontSize: 24 }} />}
              />
              <Menu
                anchor={anchor}
                open={open}
                onClose={handleClose}
                options = {options}
              />
            </>
              : ''
          }
        </div>
      </div>
      <Modal
        open = {modalOpen}
        onClose={() => setModalOpen(false)}
      >
        <Typography type = 'h6'>{modalData.title}</Typography>
        <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{modalData.message}</Typography>
        <div style = {{ display: 'flex', justifyContent: 'space-between' }}>
          <Button value = 'cancel' title = 'Cancel' ink onClick={() => setModalOpen(false)} />
          <Button value = 'handleit' title = {modalData.button} onClick={modalData.action} />
        </div>
      </Modal>
      <EditGroup open = {editOpen} closeHandler = {() => setEditOpen(false)} />
    </>
  );
};

export default NavBar;
