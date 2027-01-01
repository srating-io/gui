'use client';

import { useState } from 'react';

import TripleDotsIcon from '@esmalley/react-material-icons/MoreVert';
import CheckIcon from '@esmalley/react-material-icons/Check';
import LuggageIcon from '@esmalley/react-material-icons/Luggage';
import VisibilityIcon from '@esmalley/react-material-icons/Visibility';
import LeaderboardIcon from '@esmalley/react-material-icons/Leaderboard';

import RankPicker from '@/components/generic/RankPicker';
import Organization from '@/components/helpers/Organization';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/compare-slice';
import { IconButton, Menu, MenuOption } from '@esmalley/react-material-ui';

const AdditionalOptions = ({ organization_id }: { organization_id: string }) => {
  const dispatch = useAppDispatch();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [rankPickerOpen, setRankPickerOpen] = useState(false);

  const view = useAppSelector((state) => state.compareReducer.view);
  const neutral_site = useAppSelector((state) => state.compareReducer.neutral_site);
  const hideLowerBench = useAppSelector((state) => state.compareReducer.hideLowerBench);

  const handleClose = () => {
    setAnchor(null);
  };

  const iconStyle = { fontSize: 20 };

  const options: MenuOption[] = [
    {
      value: 'neutral_site',
      label: 'Neutral site game',
      selectable: true,
      onSelect: () => {
        dispatch(setDataKey({ key: 'neutral_site', value: !neutral_site }));
        handleClose();
      },
      icon: neutral_site ? <CheckIcon style = {iconStyle} /> : <LuggageIcon style = {iconStyle} />,
    },
    {
      value: 'rank_display',
      label: 'Rank display',
      selectable: true,
      onSelect: () => {
        setRankPickerOpen(true);
        handleClose();
      },
      icon: <LeaderboardIcon style = {iconStyle} />,
    },
  ];

  if (view === 'player' && organization_id !== Organization.getCFBID()) {
    options.push({
      value: 'hideLowerBench',
      label: 'Hide under 3 MPG',
      selectable: true,
      onSelect: () => {
        dispatch(setDataKey({ key: 'hideLowerBench', value: !hideLowerBench }));
        handleClose();
      },
      icon: hideLowerBench ? <CheckIcon style = {iconStyle} /> : <VisibilityIcon style = {iconStyle} />,
    });
  }

  return (
    <div>
      <IconButton aria-label = 'Options' onClick = {(e) => { setAnchor(e.currentTarget as HTMLElement); }} value = 'compare-options' icon = {<TripleDotsIcon style = {{ fontSize: 24 }} />} />
      <Menu
        anchor = {anchor}
        open = {Boolean(anchor)}
        onClose = {handleClose}
        options = {options}
      />
      <RankPicker open = {rankPickerOpen} openHandler = {() => { setRankPickerOpen(true); }} closeHandler = {() => { setRankPickerOpen(false); }} />
    </div>
  );
};

export default AdditionalOptions;
