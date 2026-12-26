import { useState } from 'react';

import TripleDotsIcon from '@esmalley/react-material-icons/MoreVert';


import RankPicker from '@/components/generic/RankPicker';
import SortPicker from '@/components/generic/SortPicker';
import { IconButton, Menu, MenuOption } from '@esmalley/react-material-ui';

const AdditionalOptions = () => {
  const [anchor, setAnchor] = useState(null);
  const open = Boolean(anchor);
  const [rankPickerOpen, setRankPickerOpen] = useState(false);
  const [sortPickerOpen, setSortPickerOpen] = useState(false);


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
    },
    {
      value: 'sort_display',
      label: 'Sort order',
      selectable: true,
      onSelect: () => {
        setSortPickerOpen(true);
        handleClose();
      },
    },
  ];


  return (
    <div>
      <IconButton
        value="additional-options"
        onClick={handleOpen}
        icon = {<TripleDotsIcon style = {{ fontSize: 24 }} />}
      />
      <Menu
        anchor={anchor}
        open={open}
        onClose={handleClose}
        options = {menuOptions}
      />
      <SortPicker open = {sortPickerOpen} closeHandler = {() => { setSortPickerOpen(false); }} />
      <RankPicker open = {rankPickerOpen} closeHandler = {() => { setRankPickerOpen(false); }} />
    </div>
  );
};

export default AdditionalOptions;
