'use client';

import { useEffect, useState } from 'react';
import { Dates } from '@esmalley/ts-utils';
import { Button, Paper, Tile, Typography, useTheme } from '@esmalley/react-material-ui';
import { FantasyGroupInvite, Fantasy } from '@srating-io/types';
import { useClientAPI } from '@/components/clientAPI';
import { useNavigation } from '@/components/hooks/useNavigation';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setLoading } from '@/redux/features/loading-slice';
import FantasyMode from '@/components/helpers/FantasyMode';
import Organization from '@/components/helpers/Organization';
import { getModeColor, getModeIcon } from './Contents/Home/modeIcons';


type Pending = {
  fantasy_group_invites: Fantasy.FantasyGroupInvites;
  fantasy_groups: Fantasy.FantasyGroups;
};

/**
 * Leagues the logged in user has been invited to, with join and decline. Renders nothing when there
 * are none, so it can sit at the top of a page without leaving an empty card.
 */
const PendingInvites = (
  {
    organization_id,
    style,
  }:
  {
    /** Only this sport's invites; every sport's when left out. */
    organization_id?: string | null;
    style?: React.CSSProperties;
  },
) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const session_id = useAppSelector((state) => state.userReducer.session_id);
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setPending(null);

    if (!session_id) {
      return;
    }

    let cancelled = false;

    useClientAPI({
      class: 'fantasy_group_invite',
      function: 'loadPending',
      arguments: {},
    }).then((data: FantasyGroupInvite.loadPendingResults) => {
      if (!cancelled && data && !('error' in data)) {
        setPending(data);
      }
    }).catch((err) => {
      console.log(err);
    });

    return () => {
      cancelled = true;
    };
  }, [session_id]);

  if (!pending) {
    return null;
  }

  const rows = Object.values(pending.fantasy_group_invites).filter((row) => {
    const fantasy_group = pending.fantasy_groups[row.fantasy_group_id];
    return fantasy_group && (!organization_id || fantasy_group.organization_id === organization_id);
  });

  if (!rows.length) {
    return null;
  }

  const handleAccept = (fantasy_group_invite_id: string) => {
    if (busy) {
      return;
    }

    setBusy(true);
    setErrorMessage(null);
    dispatch(setLoading(true));

    useClientAPI({
      class: 'fantasy_group_invite',
      function: 'accept',
      arguments: { fantasy_group_invite_id },
    }).then((data: FantasyGroupInvite.acceptResults) => {
      if (!data || 'error' in data) {
        setBusy(false);
        dispatch(setLoading(false));
        setErrorMessage(data?.error || 'Could not join that league, please try again.');
        return;
      }

      navigation.fantasy_group(`/fantasy_group/${data.fantasy_group_id}`);
    }).catch((err) => {
      console.log(err);
      setBusy(false);
      dispatch(setLoading(false));
      setErrorMessage('Could not join that league, please try again.');
    });
  };

  const handleDecline = (fantasy_group_invite_id: string) => {
    if (busy) {
      return;
    }

    setBusy(true);
    setErrorMessage(null);

    useClientAPI({
      class: 'fantasy_group_invite',
      function: 'decline',
      arguments: { fantasy_group_invite_id },
    }).then((data: FantasyGroupInvite.declineResults) => {
      setBusy(false);

      if (!data || 'error' in data) {
        setErrorMessage(data?.error || 'Could not decline that invite, please try again.');
        return;
      }

      const fantasy_group_invites = { ...pending.fantasy_group_invites };
      delete fantasy_group_invites[fantasy_group_invite_id];
      setPending({ ...pending, fantasy_group_invites });
    }).catch((err) => {
      console.log(err);
      setBusy(false);
      setErrorMessage('Could not decline that invite, please try again.');
    });
  };

  const getSecondary = (fantasy_group: Fantasy.FantasyGroup, expires: string) => {
    const mode = FantasyMode.getMode(fantasy_group);
    const parts: string[] = [];

    // on the account page invites from every sport share the card
    if (!organization_id) {
      parts.push(Organization.getSportText({ organization_id: fantasy_group.organization_id }));
    }

    if (mode) {
      parts.push(mode.label);
    }

    parts.push(fantasy_group.entry_fee ? `$${fantasy_group.entry_fee} entry fee` : 'Free');
    parts.push(`Invite expires ${Dates.format(Dates.parse(expires, true), 'M jS')}`);

    return parts.join(' · ');
  };

  return (
    <div style = {style}>
      <Typography type = 'h6'>Invited to</Typography>
      <Paper style = {{ padding: 16 }}>
        {rows.map((row) => {
          const fantasy_group = pending.fantasy_groups[row.fantasy_group_id];
          const mode = FantasyMode.getMode(fantasy_group);
          const Icon = getModeIcon(mode?.code);

          return (
            <Tile
              key = {row.fantasy_group_invite_id}
              icon = {<Icon style = {{ color: getModeColor(theme, mode?.code), fontSize: 24 }} />}
              primary = {fantasy_group.name}
              secondary = {getSecondary(fantasy_group, row.expires)}
              buttons = {[
                <Button key = 'decline' title = 'Decline' value = {row.fantasy_group_invite_id} ink onClick = {() => handleDecline(row.fantasy_group_invite_id)} />,
                <Button key = 'join' title = 'Join' value = {row.fantasy_group_invite_id} onClick = {() => handleAccept(row.fantasy_group_invite_id)} />,
              ]}
            />
          );
        })}
        {
          errorMessage ?
            <Typography type = 'body2' style = {{ color: theme.error.main, marginTop: 8 }}>{errorMessage}</Typography>
            : null
        }
      </Paper>
    </div>
  );
};

export default PendingInvites;
