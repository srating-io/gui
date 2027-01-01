'use client';

import React, { useState, useTransition } from 'react';
import { getMarginTop, getDateBarHeight } from '@/components/generic/DateBar';
import AdditionalOptions from '@/components/generic/Picks/AdditionalOptions';
import ConferencePicker from '@/components/generic/ConferencePicker';
import GamesFilterPicker from '@/components/generic/Games/GamesFilterPicker';
import StatusPicker from '@/components/generic/StatusPicker';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setLoading } from '@/redux/features/loading-slice';
import { Style } from '@esmalley/ts-utils';
import { useNavigation } from '@/components/hooks/useNavigation';
import { Button, Modal, Tab, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';

const rowHeight = 48;

/**
 * The filters only act on the projections. A phone has no room for them beside the tabs, so there they get a second row.
 */
const useFilterLayout = () => {
  const { width } = useWindowDimensions();
  const view = useAppSelector((state) => state.picksReducer.view);
  const isValidSession = useAppSelector((state) => state.userReducer.isValidSession);

  const showFilters = view === 'picks' && isValidSession;

  return { showFilters, isStacked: showFilters && width < 700 };
};

const useHeaderHeight = () => {
  const { isStacked } = useFilterLayout();

  return isStacked ? rowHeight * 2 : rowHeight;
};


export { useHeaderHeight };

const SubNavBar = () => {
  const navigation = useNavigation();
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const view = useAppSelector((state) => state.picksReducer.view);

  const tabOptions = {
    stats: 'Stats',
    calculator: 'Calculator',
    picks: 'Projections',
  };

  const tabOrder = ['picks', 'calculator', 'stats'];

  const [showLockedDialog, setShowLockedDialog] = useState(false);
  const [isPending, startTransition] = useTransition();

  const calcAccess = useAppSelector((state) => state.userReducer.isValidSession);

  const { showFilters, isStacked } = useFilterLayout();
  const subHeaderHeight = useHeaderHeight();
  const subHeaderTop = getMarginTop() + getDateBarHeight();

  const subHeaderStyle: React.CSSProperties = {
    height: subHeaderHeight,
    position: 'fixed',
    backgroundColor: theme.background.main,
    zIndex: Style.getStyle().zIndex.appBar,
    display: 'grid',
    gridTemplateColumns: isStacked ? '1fr auto' : 'minmax(max-content, 1fr) auto minmax(max-content, 1fr)',
    gridTemplateAreas: isStacked ? '"tabs tabs" "filters options"' : '"filters tabs options"',
    gridAutoRows: rowHeight,
    alignItems: 'center',
    top: subHeaderTop,
    left: 0,
    right: 0,
  };

  const tabs: React.JSX.Element[] = [];
  for (let i = 0; i < tabOrder.length; i++) {
    tabs.push(<Tab key = {tabOrder[i]} selected = {tabOrder[i] === view} title = {tabOptions[tabOrder[i]]} value = {tabOrder[i]} onClick={(e) => handleTabClick(e, tabOrder[i])} />);
  }

  const handleSubscribe = () => {
    dispatch(setLoading(true));
    startTransition(() => {
      navigation.getRouter().push('/pricing');
    });
  };


  const handleLiveWinRate = () => {
    dispatch(setLoading(true));
    setShowLockedDialog(false);
    handleTabClick(null, 'stats');
  };

  const handleCloseLockedDialog = () => {
    setShowLockedDialog(false);
  };

  const handleTabClick = (e, value) => {
    setShowLockedDialog(false);
    if ((value === 'calculator' || value === 'picks') && !calcAccess) {
      setShowLockedDialog(true);
      return;
    }

    const newView = value;

    navigation.picksView({
      view: newView,
      scrollTop: 0,
    });
  };


  return (
    <div style = {subHeaderStyle}>

      <div style = {{ gridArea: 'tabs', display: 'flex', justifyContent: 'center' }}>
        {tabs}
      </div>

      {
        showFilters ?
          <>
            <div style = {{ gridArea: 'filters', display: 'flex' }}>
              <ConferencePicker />
              <StatusPicker />
              <GamesFilterPicker />
            </div>
            <div style = {{ gridArea: 'options', justifySelf: 'end' }}>
              <AdditionalOptions />
            </div>
          </>
          : ''
      }

      <Modal
        open={showLockedDialog}
        onClose={handleCloseLockedDialog}
      >
        <Typography type = 'h6'>Subscription required</Typography>
        <Typography type = 'body1'>Subscribe for just $5 per month to unlock subscriber tools!</Typography>
        <Typography type = 'a' onClick = {handleLiveWinRate}>View the live accuracy</Typography>
        <div style = {{ textAlign: 'right' }}>
          <Button onClick={handleCloseLockedDialog} title = {'Maybe later'} ink value = 'later' />
          <Button onClick={handleSubscribe} autoFocus title = {'Subscribe'} value = 'subscribe' />
        </div>
      </Modal>
    </div>
  );
};

export default SubNavBar;
