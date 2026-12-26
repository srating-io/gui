'use client';

import React, { useState, useTransition } from 'react';
import { getBreakPoint, getMarginTop, getDateBarHeight } from '@/components/generic/DateBar';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setLoading } from '@/redux/features/loading-slice';
import { Style } from '@esmalley/ts-utils';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavTabs from '@/components/generic/NavTabs';
import { Button, Modal, Typography, useTheme } from '@esmalley/react-material-ui';

const getHeaderHeight = () => {
  return 48;
};


export { getHeaderHeight };

const SubNavBar = () => {
  const navigation = useNavigation();
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const view = useAppSelector((state) => state.picksReducer.view);

  const tabs = [
    { value: 'picks', label: 'Projections' },
    { value: 'calculator', label: 'Calculator' },
    { value: 'stats', label: 'Stats' },
  ];

  const [showLockedDialog, setShowLockedDialog] = useState(false);
  const [isPending, startTransition] = useTransition();

  const calcAccess = useAppSelector((state) => state.userReducer.isValidSession);

  const subHeaderHeight = getHeaderHeight();
  const subHeaderTop = getMarginTop() + getDateBarHeight();

  const subHeaderStyle: React.CSSProperties = {
    height: subHeaderHeight,
    position: 'fixed',
    backgroundColor: theme.background.main,
    zIndex: Style.getStyle().zIndex.appBar,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    top: subHeaderTop,
    left: 0,
    right: 0,
  };

  const handleSubscribe = () => {
    dispatch(setLoading(true));
    startTransition(() => {
      navigation.getRouter().push('/pricing');
    });
  };


  const handleLiveWinRate = () => {
    dispatch(setLoading(true));
    setShowLockedDialog(false);
    handleView('stats');
  };

  const handleCloseLockedDialog = () => {
    setShowLockedDialog(false);
  };

  const handleView = (value: string) => {
    setShowLockedDialog(false);
    if ((value === 'calculator' || value === 'picks') && !calcAccess) {
      setShowLockedDialog(true);
      return;
    }

    navigation.picksView({
      view: value,
      scrollTop: 0,
    });
  };


  return (
    <div style = {subHeaderStyle}>

      <NavTabs options = {tabs} value = {view} onChange = {handleView} ariaLabel = 'Projection views' />

      {/* <div style = {{'minWidth': minSubBarWidth, 'display': 'flex', 'alignItems': 'center'}}>
        <AdditionalOptions />
      </div> */}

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
