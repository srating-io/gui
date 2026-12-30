'use client';

import { useState } from 'react';

import SettingsIcon from '@esmalley/react-material-icons/Settings';
import CheckIcon from '@esmalley/react-material-icons/Check';
import VisibilityIcon from '@esmalley/react-material-icons/Visibility';
import MilitaryTechIcon from '@esmalley/react-material-icons/MilitaryTech';
import SortIcon from '@esmalley/react-material-icons/Sort';


import RankPicker from '@/components/generic/RankPicker';
import SortPicker from '@/components/generic/SortPicker';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/display-slice';
import { IconButton, Menu, MenuDivider, MenuOption, Tooltip } from '@esmalley/react-material-ui';

const AdditionalOptions = () => {
  const [anchor, setAnchor] = useState(null);
  const open = Boolean(anchor);
  const [rankPickerOpen, setRankPickerOpen] = useState(false);
  const [sortPickerOpen, setSortPickerOpen] = useState(false);

  const dispatch = useAppDispatch();
  const hideOdds = useAppSelector((state) => state.displayReducer.hideOdds);


  const handleOpen = (event) => {
    setAnchor(event.currentTarget);
  };

  const handleClose = () => {
    setAnchor(null);
  };

  const menuOptions: MenuOption[] = [
    {
      value: 'rank_display',
      label: 'Rank display',
      selectable: true,
      onSelect: () => {
        setRankPickerOpen(true);
        handleClose();
      },
      icon: <MilitaryTechIcon style = {{ fontSize: 20 }} />,
    },
    {
      value: 'sort_display',
      label: 'Sort order',
      selectable: true,
      onSelect: () => {
        setSortPickerOpen(true);
        handleClose();
      },
      icon: <SortIcon style = {{ fontSize: 20 }} />,
    },
    {
      value: null,
      selectable: false,
      customLabel: <MenuDivider />,
    },
    {
      value: 'odds_display',
      label: 'Hide market lines',
      selectable: true,
      onSelect: () => {
        dispatch(setDataKey({ key: 'hideOdds', value: (hideOdds === 1 ? 0 : 1) }));
      },
      icon: hideOdds ? <CheckIcon style = {{ fontSize: 20 }} /> : <VisibilityIcon style = {{ fontSize: 20 }} />,
    },
  ];


  return (
    <div>
      <Tooltip onClickRemove text = {'Additional options'}>
        <IconButton
          value="additional-options"
          aria-label = 'Additional options'
          onClick={handleOpen}
          icon = {<SettingsIcon style = {{ fontSize: 24 }} />}
        />
      </Tooltip>
      <Menu
        anchor={anchor}
        open={open}
        onClose={handleClose}
        options = {menuOptions}
      />
      <SortPicker open = {sortPickerOpen} openHandler = {() => { setSortPickerOpen(true); }} closeHandler = {() => { setSortPickerOpen(false); }} />
      <RankPicker open = {rankPickerOpen} openHandler = {() => { setRankPickerOpen(true); }} closeHandler = {() => { setRankPickerOpen(false); }} />
    </div>
  );
};

export default AdditionalOptions;
