'use client';

import { useState } from 'react';
import SettingsIcon from '@esmalley/react-material-icons/Settings';
import CheckIcon from '@esmalley/react-material-icons/Check';
import VisibilityIcon from '@esmalley/react-material-icons/Visibility';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/dashboard-slice';
import { IconButton, Menu, MenuOption, Tooltip } from '@esmalley/react-material-ui';

/** Which of the keys that are hidden by default the api keys panel shows. */
const KeysOptions = ({ trials, lapsed }: { trials: number; lapsed: number }) => {
  const dispatch = useAppDispatch();

  const [anchor, setAnchor] = useState(null);

  const showTrialKeys = useAppSelector((state) => state.dashboardReducer.showTrialKeys);
  const showLapsedKeys = useAppSelector((state) => state.dashboardReducer.showLapsedKeys);

  const handleOpen = (event) => {
    setAnchor(event.currentTarget);
  };

  const handleClose = () => {
    setAnchor(null);
  };

  const getIcon = (shown: boolean) => (
    shown ? <CheckIcon style = {{ fontSize: 20 }} /> : <VisibilityIcon style = {{ fontSize: 20 }} />
  );

  const menuOptions: MenuOption[] = [
    {
      value: 'trial_keys',
      label: `Show trial keys (${trials})`,
      selectable: true,
      onSelect: () => {
        dispatch(setDataKey({ key: 'showTrialKeys', value: !showTrialKeys }));
      },
      icon: getIcon(showTrialKeys),
    },
    {
      value: 'lapsed_keys',
      label: `Show lapsed keys (${lapsed})`,
      selectable: true,
      onSelect: () => {
        dispatch(setDataKey({ key: 'showLapsedKeys', value: !showLapsedKeys }));
      },
      icon: getIcon(showLapsedKeys),
    },
  ];

  return (
    <div>
      <Tooltip onClickRemove text = 'Additional options'>
        <IconButton
          value = 'keys-options'
          onClick = {handleOpen}
          icon = {<SettingsIcon style = {{ fontSize: 24 }} />}
        />
      </Tooltip>
      <Menu
        anchor = {anchor}
        open = {Boolean(anchor)}
        onClose = {handleClose}
        options = {menuOptions}
      />
    </div>
  );
};

export default KeysOptions;
