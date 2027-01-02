'use client';

import Chip from '@/components/generic/Chip';
import { Button, Tile, useTheme } from '@esmalley/react-material-ui';
import { useNavigation } from '@/components/hooks/useNavigation';
import { LeagueRow } from '@/components/helpers/FantasyHome';
import { getModeColor, getModeIcon } from './modeIcons';
import { AccountGate } from './useAccountGate';


const LeagueTile = (
  {
    row,
    gate,
    showMode,
  }:
  {
    row: LeagueRow;
    gate: AccountGate;
    /** Off when every row is the same mode, where the label is just noise. */
    showMode: boolean;
  },
) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { fantasy_group, mode } = row;

  const Icon = getModeIcon(mode.code);
  const path = `/fantasy_group/${fantasy_group.fantasy_group_id}`;

  const buttons: React.JSX.Element[] = [];

  if (!row.isMember && !row.isJoinable) {
    const isFull = row.spotsLeft === 0 && row.isOpen;

    buttons.push(
      <Chip
        key = 'status'
        value = 'status'
        title = {isFull ? 'Full' : 'Closed to new entries'}
        style = {{ marginRight: 4, color: isFull ? theme.warning.main : theme.error.main }}
      />,
    );
  }

  if (row.isJoinable) {
    buttons.push(
      <Button
        key = 'join'
        title = 'Join'
        value = {fantasy_group.fantasy_group_id}
        ink
        onClick = {() => gate('Account required to join a fantasy league', () => navigation.fantasy_group(path))}
      />,
    );
  } else {
    // a closed league is still worth watching, and its page renders for a logged out visitor
    buttons.push(
      <Button
        key = 'view'
        title = 'View'
        value = {fantasy_group.fantasy_group_id}
        ink
        onClick = {() => navigation.fantasy_group(path)}
      />,
    );
  }

  return (
    <Tile
      icon = {<Icon style = {{ color: getModeColor(theme, mode.code), fontSize: 24 }} />}
      primary = {fantasy_group.name}
      secondary = {showMode ? `${mode.label} · ${row.summary}` : row.summary}
      buttons = {buttons}
    />
  );
};

export default LeagueTile;
