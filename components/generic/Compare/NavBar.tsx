'use client';

import React from 'react';
import { getBreakPoint, getHeaderHeight, getMarginTop } from './Header/ClientWrapper';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import { setDataKey } from '@/redux/features/compare-slice';


import PlayerAdditionalOptions from './PlayerAdditionalOptions';
import TeamAdditionalOptions from './TeamAdditionalOptions';

import SensorOccupiedIcon from '@esmalley/react-material-icons/SensorOccupied';
import CalendarViewMonthIcon from '@esmalley/react-material-icons/CalendarViewMonth';
import { useScrollContext } from '@/contexts/scrollContext';
import Organization from '@/components/helpers/Organization';
import { Style } from '@esmalley/ts-utils';
import { IconButton, TabOption, Tabs, Tooltip, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';
// import GroupsIcon from '@esmalley/react-material-icons/Groups';
// import StadiumIcon from '@esmalley/react-material-icons/Stadium';
// import LocalAirportIcon from '@esmalley/react-material-icons/LocalAirport';
// import HealingIcon from '@esmalley/react-material-icons/Healing';

const getNavHeaderHeight = () => {
  return 48;
};

const getSubNavHeaderHeight = () => {
  return 40;
};



export { getNavHeaderHeight, getSubNavHeaderHeight };

const NavBar = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const navHeaderHeight = getNavHeaderHeight();
  const { width } = useWindowDimensions();

  const scrollRef = useScrollContext();

  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  // const division_id = useAppSelector((state) => state.organizationReducer.division_id);
  const view = useAppSelector((state) => state.compareReducer.view);
  const subview = useAppSelector((state) => state.compareReducer.subview) || (view === 'trends' ? 'stat_compare' : null);
  const home_team_id = useAppSelector((state) => state.compareReducer.home_team_id);
  const away_team_id = useAppSelector((state) => state.compareReducer.away_team_id);
  // const neutral_site = useAppSelector((state) => state.compareReducer.neutral_site);
  const topPlayersOnly = useAppSelector((state) => state.compareReducer.topPlayersOnly);


  const tabs = [
    { value: 'team', label: 'Team' },
    { value: 'player', label: 'Players' },
    { value: 'trends', label: 'Trends' },
  ];

  const subTabs: TabOption<string>[] = view === 'trends' ? [
    { value: 'stat_compare', label: 'Stat compare' },
    { value: 'previous_matchups', label: 'Prev. Matchups' },
  ] : [];

  const handleSubView = (newSubView: string | null) => {
    if (scrollRef && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }

    navigation.compareView({ subview: newSubView });
  };


  let minSubBarWidth = 75;

  if (width < getBreakPoint()) {
    minSubBarWidth = 40;
  }

  const headerStyle: React.CSSProperties = {
    height: navHeaderHeight,
    position: 'fixed',
    backgroundColor: theme.background.main,
    zIndex: Style.getZIndex().drawer,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    top: getHeaderHeight() + getMarginTop(),
    left: 0,
    right: 0,
    padding: (width < getBreakPoint() ? '0px 5px' : '0px 20px'),
  };

  const subHeaderStyle: React.CSSProperties = {
    position: 'fixed',
    backgroundColor: theme.background.main,
    height: getSubNavHeaderHeight(),
    width: '100%',
    // plain center cuts the first tabs off when the row overflows
    justifyContent: 'safe center',
    top: getHeaderHeight() + getSubNavHeaderHeight() + getMarginTop() + 8,
    left: 0,
    right: 0,
    padding: (width < getBreakPoint() ? '0px 5px' : '0px 20px'),
  };

  const leftButtons: React.JSX.Element[] = [];
  const middleButtons: React.JSX.Element[] = [];
  const rightButtons: React.JSX.Element[] = [];


  middleButtons.push(
    <Tabs
      key = 'compare-views'
      options = {tabs}
      value = {view}
      onChange = {(value) => navigation.compareView({ view: value })}
      ariaLabel = 'Compare views'
      style = {{ width: '100%', justifyContent: 'safe center' }}
    />,
  );

  if (view === 'team') {
    rightButtons.push(<TeamAdditionalOptions key = {'team-additional'} />);

    leftButtons.push(
      <Tooltip onClickRemove key = {'table-button'} text = {subview === 'table' ? 'View compare mode' : 'View table mode'}>
        <IconButton
          value = 'table-card-button'
          onClick = {() => handleSubView(subview === 'table' ? null : 'table')}
          icon = {<CalendarViewMonthIcon style = {{ fontSize: 24, color: theme[(subview === 'table' ? 'success' : 'primary')].main }} />}
        />
      </Tooltip>,
    );
  } else if (view === 'player') {
    if (Organization.getCFBID() !== organization_id) {
      rightButtons.push(<PlayerAdditionalOptions key = {'player-additional'} />);

      leftButtons.push(
        <Tooltip onClickRemove key = {'top-player-button'} text = {topPlayersOnly ? 'Show all players' : 'View top MPG players'}>
          <IconButton
            value = 'top-players-button'
            onClick = {() => { dispatch(setDataKey({ key: 'topPlayersOnly', value: !topPlayersOnly })); }}
            icon = {<SensorOccupiedIcon style = {{ fontSize: 24, color: theme[(topPlayersOnly ? 'success' : 'primary')].main }} />}
          />
        </Tooltip>,
      );
    }
  }

  if (!home_team_id || !away_team_id) {
    return null;
  }

  return (
    <>
      <div style = {headerStyle}>
        <div style = {{ minWidth: minSubBarWidth, display: 'flex', justifyContent: 'flex-start' }}>
          {leftButtons}
        </div>

        <div style = {{ minWidth: minSubBarWidth, display: 'flex', justifyContent: 'center' }}>
          {middleButtons}
        </div>

        <div style = {{ minWidth: minSubBarWidth, display: 'flex', justifyContent: 'flex-end' }}>
          {rightButtons}
        </div>
      </div>
      {
      subTabs.length ?
        <Tabs options = {subTabs} value = {subview} onChange = {handleSubView} ariaLabel = 'Compare trends' style = {subHeaderStyle} />
        : ''
      }
    </>
  );
};

export default NavBar;
