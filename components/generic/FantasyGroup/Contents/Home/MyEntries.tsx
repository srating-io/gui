'use client';

/* eslint-disable no-nested-ternary */

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/fantasy_group-slice';
import SentimentVeryDissatisfiedIcon from '@esmalley/react-material-icons/SentimentVeryDissatisfied';
import AddIcon from '@esmalley/react-material-icons/Add';
import CreateEntry from './CreateEntry';
import StadiumIcon from '@esmalley/react-material-icons/Stadium';
import FantasyGroup from '@/components/helpers/FantasyGroup';
import FantasyMode from '@/components/helpers/FantasyMode';
import { getSwapClosedReason } from '@/components/helpers/FantasySwap';
import useViewEntry from '@/components/hooks/useViewEntry';
import { useNavigation } from '@/components/hooks/useNavigation';
import { Button, IconButton, Paper, Tile, Typography, useTheme } from '@esmalley/react-material-ui';
import { Fantasy } from '@srating-io/types';

const MyEntries = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const fantasy_group = useAppSelector((state) => state.fantasyGroupReducer.fantasy_group);
  const fantasy_entrys = useAppSelector((state) => state.fantasyGroupReducer.fantasy_entrys);
  const user = useAppSelector((state) => state.userReducer.user);

  const navigation = useNavigation();
  const viewEntry = useViewEntry(fantasy_group);
  const canSwap = !getSwapClosedReason(fantasy_group);

  const fantasyHelper = new FantasyGroup({ fantasy_group });

  // shared, so the checklist and the how it works card can open this modal without a second mount
  const joining_entry_name = useAppSelector((state) => state.fantasyGroupReducer.joining_entry_name);
  const joining = joining_entry_name !== null;

  const my_fantasy_entrys: Fantasy.FantasyEntry[] = [];

  for (const fantasy_entry_id in fantasy_entrys) {
    const row = fantasy_entrys[fantasy_entry_id];

    if (row.user_id === user.user_id) {
      my_fantasy_entrys.push(row);
    }
  }

  const handleTileClick = (e, fantasy_entry_id) => {
    viewEntry(fantasy_entry_id);
  };


  const rows = my_fantasy_entrys.map((row, index) => {
    return (
      <Tile
        key = {row.fantasy_entry_id}
        icon={<StadiumIcon style = {{ fontSize: 24, color: theme.deepOrange[500] }} />}
        primary={row.name}
        secondary={`${fantasy_group.entry_fee ? (row.paid ? 'Paid' : 'Pending payment') : 'Free'} ${FantasyMode.getMode(fantasy_group)?.label.toLowerCase() || ''} entry`}
        buttons = {[
          // An unpaid entry used to be a dead end - "Pending payment" with nothing but View, while
          // still taking up one of the user's slots. billing resumes it rather than duplicating it.
          ...(fantasy_group.entry_fee && !row.paid ? [
            <Button key = {`pay-${row.fantasy_entry_id}`} title = 'Pay now' value = {row.fantasy_entry_id} ink onClick={handlePay} />,
          ] : []),
          ...(canSwap ? [
            <Button key = {`swap-${row.fantasy_entry_id}`} title = 'Swap' value = {row.fantasy_entry_id} ink onClick={() => navigation.fantasyGroupView({ view: 'swaps', fantasy_entry_id: row.fantasy_entry_id })} />,
          ] : []),
          <Button key = {row.fantasy_entry_id} title = 'View' value = {row.fantasy_entry_id} ink onClick={handleTileClick} />,
        ]}
      />
    );
  }).filter((r) => r !== null);

  // A seat in a paid league is taken by a paid entry, which is what billing enforces. Counting the
  // unpaid ones here locked a user out of their own league after one abandoned checkout.
  const taken_entries = (
    fantasy_group.entry_fee ?
      my_fantasy_entrys.filter((row) => +row.paid === 1).length
      : my_fantasy_entrys.length
  );

  // todo check start date too? I guess this assumes i will lock the group after it starts
  const canJoin = (
    fantasy_group.locked === 0 &&
    fantasy_group.entries_per_user > taken_entries
  );

  const handleJoin = () => {
    if (joining) {
      return;
    }

    dispatch(setDataKey({ key: 'joining_entry_name', value: '' }));
  };

  const handlePay = (e, fantasy_entry_id) => {
    if (joining) {
      return;
    }

    dispatch(setDataKey({ key: 'joining_entry_name', value: fantasy_entrys[fantasy_entry_id]?.name || '' }));
  };

  const paperButtons: React.JSX.Element[] = [];

  if (canJoin && my_fantasy_entrys.length > 0) {
    paperButtons.push(
      <IconButton type = 'circle' value = 'join' onClick = {handleJoin} icon={<AddIcon style = {{ fontSize: 24 }} />} />,
    );
  }

  const getContents = () => {
    if (rows.length) {
      return (
        <div>{rows}</div>
      );
    }

    if (canJoin && my_fantasy_entrys.length === 0) {
      return (
        <div style = {{ textAlign: 'center' }}>
          <Button title = 'Create entry' value = 'join' onClick = {handleJoin} />
        </div>
      );
    }

    return (
      <div style = {{ padding: 16, display: 'flex', justifyContent: 'center', alignItems: 'center', fontStyle: 'italic', color: theme.text.secondary }}>
        <span style = {{ display: 'flex', marginRight: 10 }}><SentimentVeryDissatisfiedIcon style = {{ fontSize: 24 }} /></span>
        <Typography type = 'body1' style = {{ color: theme.text.secondary }}>No entries yet!</Typography>
      </div>
    );
  };



  return (
    <div>
      <CreateEntry
        open = {joining}
        initialName = {joining_entry_name || ''}
        closeHandler = {(fantasy_entry_id) => {
          dispatch(setDataKey({ key: 'joining_entry_name', value: null }));

          if (fantasyHelper.isNCAABracket() && fantasy_entry_id) {
            handleTileClick(null, fantasy_entry_id);
          }
        }}
      />
      <Typography type = 'h6'>My Entries</Typography>
      <Paper style={{ padding: 16 }} buttons={paperButtons}>
        {getContents()}
      </Paper>
    </div>
  );
};

export default MyEntries;
