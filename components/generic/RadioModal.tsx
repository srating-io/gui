'use client';

import React, { useRef } from 'react';

import { Modal, RadioGroup, RadioOption, Typography, useTheme } from '@esmalley/react-material-ui';


/**
 * A modal that asks for one of a few options, and closes once it has been picked.
 */
const RadioModal = (
  {
    open,
    title,
    description,
    options,
    value,
    onChange,
    onClose,
  }:
  {
    open: boolean;
    title: string;
    description?: string;
    options: RadioOption[];
    value: string | null;
    onChange: (value: string) => void;
    onClose: () => void;
  },
) => {
  const theme = useTheme();
  const isArrowing = useRef(false);

  // arrows pick every option they pass, so those leave it open and enter or space confirms
  const handleClick = (e: React.MouseEvent) => {
    if (e.target instanceof HTMLInputElement && !isArrowing.current) {
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    isArrowing.current = e.key.startsWith('Arrow');

    // a radio that is already checked sends no click of its own
    if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof HTMLInputElement && e.target.checked) {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <Modal open = {open} onClose = {onClose}>
      <Typography type = 'h6'>{title}</Typography>
      {description ? <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{description}</Typography> : ''}
      <div
        onClick = {handleClick}
        onPointerDown = {() => { isArrowing.current = false; }}
        onKeyDown = {handleKeyDown}
      >
        <RadioGroup
          options = {options}
          value = {value}
          onChange = {(newValue) => onChange(newValue as string)}
          ariaLabel = {title}
          style = {{ marginTop: 8 }}
        />
      </div>
    </Modal>
  );
};

export default RadioModal;
