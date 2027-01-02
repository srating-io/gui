'use client';

import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';
import { getNavHeaderHeight } from './NavBar';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import LegendToggleIcon from '@esmalley/react-material-icons/LegendToggle';
import HistoryIcon from '@esmalley/react-material-icons/History';
import { useSearchParams } from 'next/navigation';
import { setDataKey } from '@/redux/features/team-slice';
import AdditionalOptions from './Contents/Schedule/AdditionalOptions';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavBarBase, { navBarHeight } from '@/components/generic/NavBar';
import { IconButton, TabOption, Tooltip, useTheme } from '@esmalley/react-material-ui';

const getSubNavHeaderHeight = () => navBarHeight;

export { getSubNavHeaderHeight };

const SubNavBar = ({ view }) => {
  const theme = useTheme();
  const navigation = useNavigation();

  const dispatch = useAppDispatch();
  const scheduleView = useAppSelector((state) => state.teamReducer.scheduleView);
  const showScheduleDifferentials = useAppSelector((state) => state.teamReducer.showScheduleDifferentials);
  const showScheduleHistoricalRankRecord = useAppSelector((state) => state.teamReducer.showScheduleHistoricalRankRecord);
  const statsCharts = useAppSelector((state) => state.teamReducer.statsCharts);
  const defaultSubview = { schedule: 'schedule', stats: 'team', staff: 'lineups' }[view] || 'stats';
  // the url, not the slice: the server render has no slice value, so reading it there mismatches on hydration
  const searchParams = useSearchParams();
  const subview = searchParams?.get('subview') || defaultSubview;


  let tabs: TabOption<string>[] = [];

  if (view === 'schedule') {
    tabs = [
      { value: 'schedule', label: 'Games' },
      { value: 'travel', label: 'Travel' },
    ];
  } else if (view === 'stats') {
    tabs = [
      { value: 'team', label: 'Team' },
      { value: 'player', label: 'Players' },
      { value: 'info', label: 'Info' },
    ];
  } else if (view === 'staff') {
    tabs = [
      { value: 'lineups', label: 'Lineups' },
      { value: 'onoff', label: 'Player impact' },
      { value: 'planner', label: 'Planner' },
    ];
  } else if (view === 'trends') {
    tabs = [
      { value: 'stats', label: 'Stats' },
      { value: 'accuracy', label: 'Accuracy' },
      { value: 'ranking', label: 'Ranking' },
    ];
  }

  // narrower on phones, so the tabs fit between the buttons
  const buttonStyle = {
    minWidth: 64,
    whiteSpace: 'nowrap',
    '@media (min-width:600px)': { minWidth: 100 },
  } as React.CSSProperties;

  const leftButtons: React.JSX.Element[] = [];
  const rightButtons: React.JSX.Element[] = [];

  // the chart toggles and the table switch only act on the schedule itself
  if (view === 'schedule' && subview === 'schedule') {
    if (scheduleView === 'default') {
      leftButtons.push(
        <Tooltip key = {'toggle-all-historical-charts-tooltip'} text = {'Toggle all historical charts'}>
          <IconButton
            value = 'differential-button'
            onClick = {() => dispatch(setDataKey({ key: 'showScheduleDifferentials', value: !showScheduleDifferentials }))}
            icon = {<LegendToggleIcon style = {{ fontSize: 24, color: theme[(showScheduleDifferentials ? 'success' : 'primary')].main }} />}
          />
        </Tooltip>,
      );

      leftButtons.push(
        <Tooltip key = {'toggle-all-historical-ranking-tooltip'} text = {showScheduleHistoricalRankRecord ? 'Show current record / rank' : 'Show historical record / rank at time of game'}>
          <IconButton
            containerStyle={{ marginLeft: 5 }}
            value = 'historical-button'
            onClick = {() => dispatch(setDataKey({ key: 'showScheduleHistoricalRankRecord', value: !showScheduleHistoricalRankRecord }))}
            icon = {<HistoryIcon style = {{ fontSize: 24, color: theme[(showScheduleHistoricalRankRecord ? 'success' : 'primary')].main }} />}
          />
        </Tooltip>,
      );
    }

    rightButtons.push(<AdditionalOptions key = {'additional-options'} />);
  }

  // the team stats page leads with three charts, which summarise the grid below rather than saying
  // anything it does not. They are a thing to reach for, so they stay off until asked for.
  if (view === 'stats' && subview === 'team') {
    leftButtons.push(
      <Tooltip key = {'toggle-stats-charts-tooltip'} text = {statsCharts ? 'Hide charts' : 'Show charts'}>
        <IconButton
          value = 'stats-charts-button'
          onClick = {() => dispatch(setDataKey({ key: 'statsCharts', value: !statsCharts }))}
          icon = {<LegendToggleIcon style = {{ fontSize: 24, color: theme[(statsCharts ? 'success' : 'primary')].main }} />}
        />
      </Tooltip>,
    );
  }

  return (
    <NavBarBase
      variant = 'sub'
      tabs = {tabs}
      selected = {subview}
      onChange = {(value) => navigation.teamView({ subview: value })}
      top = {getHeaderHeight() + getMarginTop() + getNavHeaderHeight()}
      left = {<>{leftButtons}</>}
      right = {<>{rightButtons}</>}
      buttonStyle = {buttonStyle}
    />
  );
};

export default SubNavBar;
