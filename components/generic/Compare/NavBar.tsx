'use client';

import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { setDataKey } from '@/redux/features/compare-slice';


import PlayerAdditionalOptions from './PlayerAdditionalOptions';
import TeamAdditionalOptions from './TeamAdditionalOptions';

import SensorOccupiedIcon from '@esmalley/react-material-icons/SensorOccupied';
import CalendarViewMonthIcon from '@esmalley/react-material-icons/CalendarViewMonth';
import { useScrollContext } from '@/contexts/scrollContext';
import { useNavigation } from '@/components/hooks/useNavigation';
import Organization from '@/components/helpers/Organization';
import NavBarBase, { navBarHeight } from '@/components/generic/NavBar';
import { Color } from '@esmalley/ts-utils';
import { IconButton, Tooltip, useTheme } from '@esmalley/react-material-ui';

const getNavHeaderHeight = () => navBarHeight;

const getSubNavHeaderHeight = () => navBarHeight;

export { getNavHeaderHeight, getSubNavHeaderHeight };

const tabs = [
  { value: 'team', label: 'Team' },
  { value: 'player', label: 'Players' },
  { value: 'trends', label: 'Trends' },
];

const trendsTabs = [
  { value: 'stat_compare', label: 'Stat compare' },
  { value: 'previous_matchups', label: 'Prev. Matchups' },
];

const NavBar = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  const scrollRef = useScrollContext();

  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const view = useAppSelector((state) => state.compareReducer.view);
  const subview = useAppSelector((state) => state.compareReducer.subview) || (view === 'trends' ? 'stat_compare' : null);
  const home_team_id = useAppSelector((state) => state.compareReducer.home_team_id);
  const away_team_id = useAppSelector((state) => state.compareReducer.away_team_id);
  const topPlayersOnly = useAppSelector((state) => state.compareReducer.topPlayersOnly);

  if (!home_team_id || !away_team_id) {
    return null;
  }

  const handleSubView = (value: string | null) => {
    navigation.compareView({ subview: value, scrollTop: 0 });

    if (scrollRef && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  };

  // green and blue both turn near white on this bar, so a filled button is what says a toggle is on
  const getToggleProps = (on: boolean) => ({
    type: on ? 'circle' as const : 'standard' as const,
    iconStyle: {
      fontSize: 24,
      color: on ? theme.color.onSecondaryContainer : Color.getTextColor(theme.color.onSurfaceVariant, theme.header.main),
    },
  });

  let left: React.ReactNode = null;
  let right: React.ReactNode = null;

  if (view === 'team') {
    const isTable = subview === 'table';
    const { type, iconStyle } = getToggleProps(isTable);

    left = (
      <Tooltip onClickRemove key = {'table-button'} text = {isTable ? 'View compare mode' : 'View table mode'}>
        <IconButton
          value = 'table-card-button'
          type = {type}
          onClick = {() => handleSubView(isTable ? null : 'table')}
          icon = {<CalendarViewMonthIcon style = {iconStyle} />}
        />
      </Tooltip>
    );
    right = <TeamAdditionalOptions />;
  } else if (view === 'player' && Organization.getCFBID() !== organization_id) {
    const { type, iconStyle } = getToggleProps(topPlayersOnly);

    left = (
      <Tooltip onClickRemove key = {'top-player-button'} text = {topPlayersOnly ? 'Show all players' : 'View top MPG players'}>
        <IconButton
          value = 'top-players-button'
          type = {type}
          onClick = {() => { dispatch(setDataKey({ key: 'topPlayersOnly', value: !topPlayersOnly })); }}
          icon = {<SensorOccupiedIcon style = {iconStyle} />}
        />
      </Tooltip>
    );
    right = <PlayerAdditionalOptions />;
  }

  const top = getHeaderHeight() + getMarginTop();

  return (
    <>
      <NavBarBase
        tabs = {tabs}
        selected = {view}
        onChange = {(value) => navigation.compareView({ view: value, scrollTop: 0 })}
        top = {top}
        left = {left}
        right = {right}
      />
      {view === 'trends' ?
        <NavBarBase variant = 'sub' tabs = {trendsTabs} selected = {subview} onChange = {handleSubView} top = {top + getNavHeaderHeight()} />
        : null}
    </>
  );
};

export default NavBar;
