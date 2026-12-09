'use client';

import { useState } from 'react';

import TripleDotsIcon from '@esmalley/react-material-icons/MoreVert';
import { IconButton, Menu, MenuOption } from '@esmalley/react-material-ui';
import TechnicalDetails, { TechnicalDetail, copyText } from '@/components/generic/TechnicalDetails';

/**
 * The triple dots menu on an entity header. The first detail is the row's own id, which "Copy id" copies.
 */
const EntityOptions = (
  { details, options = [] }:
  { details: TechnicalDetail[]; options?: MenuOption[]; },
) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const handleClose = () => {
    setAnchor(null);
  };

  // const id = details.length ? details[0].value : null;

  const menuOptions: MenuOption[] = [
    ...options.map((option) => ({
      ...option,
      // the caller's handlers do not know about this menu, so close it for them
      onSelect: (selected: MenuOption) => {
        handleClose();
        if (option.onSelect) {
          option.onSelect(selected);
        }
      },
    })),
    // {
    //   value: 'copy-id',
    //   label: 'Copy id',
    //   selectable: true,
    //   disabled: id === null || id === undefined || id === '',
    //   onSelect: () => {
    //     handleClose();
    //     copyText(id as string | number);
    //   },
    // },
    {
      value: 'technical-details',
      label: 'Technical details',
      selectable: true,
      onSelect: () => {
        handleClose();
        setDetailsOpen(true);
      },
    },
  ];

  return (
    <div>
      <IconButton
        value = 'additional-options'
        onClick = {(event) => { setAnchor(event.currentTarget as HTMLElement); }}
        icon = {<TripleDotsIcon style = {{ fontSize: 24 }} />}
      />
      <Menu
        anchor = {anchor}
        open = {Boolean(anchor)}
        onClose = {handleClose}
        options = {menuOptions}
      />
      <TechnicalDetails open = {detailsOpen} onClose = {() => { setDetailsOpen(false); }} details = {details} />
    </div>
  );
};

export default EntityOptions;
