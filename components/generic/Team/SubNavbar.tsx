'use client';

import { useTransition } from 'react';
import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';
import { getNavHeaderHeight } from './NavBar';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import LegendToggleIcon from '@esmalley/react-material-icons/LegendToggle';
import HistoryIcon from '@esmalley/react-material-icons/History';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { setDataKey } from '@/redux/features/team-slice';
import AdditionalOptions from './Contents/Schedule/AdditionalOptions';
import { Style } from '@esmalley/ts-utils';
import { IconButton, Tab, Tooltip, useTheme } from '@esmalley/react-material-ui';

const getSubNavHeaderHeight = () => 42;

export { getSubNavHeaderHeight };

const SubNavBar = ({ view }) => {
  const theme = useTheme();
  const router = useRouter();
  const pathName = usePathname();
  const [isPending, startTransition] = useTransition();


  const dispatch = useAppDispatch();
  const scheduleView = useAppSelector((state) => state.teamReducer.scheduleView);
  const showScheduleDifferentials = useAppSelector((state) => state.teamReducer.showScheduleDifferentials);
  const showScheduleHistoricalRankRecord = useAppSelector((state) => state.teamReducer.showScheduleHistoricalRankRecord);
  const statsCharts = useAppSelector((state) => state.teamReducer.statsCharts);
  const defaultSubview = { schedule: 'schedule', stats: 'team', staff: 'lineups' }[view] || 'stats';
  // the url, not the slice: the server render has no slice value, so reading it there mismatches on hydration
  const searchParams = useSearchParams();
  const subview = searchParams?.get('subview') || defaultSubview;


  let tabOrder: string[] = [];
  let tabOptions = {};

  if (view === 'schedule') {
    tabOrder = ['schedule', 'travel'];
    tabOptions = {
      schedule: 'Games',
      travel: 'Travel',
    };
  } else if (view === 'stats') {
    tabOrder = ['team', 'player', 'info'];
    tabOptions = {
      team: 'Team',
      player: 'Players',
      info: 'Info',
    };
  } else if (view === 'staff') {
    tabOrder = ['lineups', 'onoff', 'planner'];
    tabOptions = {
      lineups: 'Lineups',
      onoff: 'Player impact',
      planner: 'Planner',
    };
  } else if (view === 'trends') {
    tabOrder = ['stats', 'accuracy', 'ranking'];
    tabOptions = {
      ranking: 'Ranking',
      stats: 'Stats',
      accuracy: 'Accuracy',
    };
  }


  const subHeaderHeight = getSubNavHeaderHeight();

  // phones get narrow side columns so the tabs between them keep their full labels
  const wide = '@media (min-width:600px)';

  const subHeaderStyle = {
    height: subHeaderHeight,
    position: 'fixed',
    backgroundColor: theme.background.main,
    zIndex: Style.getStyle().zIndex.appBar,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    top: getHeaderHeight() + getMarginTop() + getNavHeaderHeight(),
    left: 0,
    right: 0,
    padding: '0px 8px',
    [wide]: { padding: '0px 20px' },
  };

  const sideStyle = {
    minWidth: 40,
    flexShrink: 0,
    display: 'flex',
    [wide]: { minWidth: 75 },
  };

  const tabStyle = {
    minWidth: 64,
    whiteSpace: 'nowrap',
    [wide]: { minWidth: 100 },
  } as React.CSSProperties;

  const leftButtons: React.JSX.Element[] = [];
  const middleButtons: React.JSX.Element[] = [];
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

  if (tabOrder.length) {
    const tabs: React.JSX.Element[] = [];

    const handleTabClick = (e, value) => {
      const newSubview = value;

      if (newSubview !== subview) {
        dispatch(setDataKey({ key: 'subview', value: newSubview }));
        dispatch(setDataKey({ key: 'loadingView', value: true }));

        const current = new URLSearchParams(window.location.search);
        current.set('subview', newSubview);

        window.history.replaceState(null, '', `?${current.toString()}`);

        // use pushState if we want to add to back button history
        // window.history.pushState(null, '', `?${current.toString()}`);

        const search = current.toString();
        const query = search ? `?${search}` : '';

        startTransition(() => {
          router.replace(`${pathName}${query}`);
        });
        // const current = new URLSearchParams(Array.from(searchParams.entries()));
        // current.set('subview', subView);
        // const search = current.toString();
        // const query = search ? `?${search}` : '';

        // dispatch(setLoading(true));
        // startTransition(() => {
        //   router.replace(`${pathName}${query}`);
        // });
      }
    };


    for (let i = 0; i < tabOrder.length; i++) {
      const selected = tabOrder[i] === subview;
      tabs.push(<Tab key = {tabOrder[i]} title = {tabOptions[tabOrder[i]]} value = {tabOrder[i]} selected = {selected} onClick={handleTabClick} buttonStyle = {tabStyle} />);
    }

    // auto margins center the tabs; justify-content: center would push an overflowing first tab out of scroll reach
    middleButtons.push(
      <div key = {subview} style = {{ width: '100%', display: 'flex', overflowX: 'auto', overflowY: 'hidden', scrollbarWidth: 'none' }}>
        <div style = {{ display: 'flex', margin: '0px auto' }}>
          {tabs}
        </div>
      </div>,
    );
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
    <div className = {Style.getStyleClassName(subHeaderStyle)}>
      <div className = {Style.getStyleClassName(sideStyle)}>
        {leftButtons}
      </div>

      <div style = {{ flex: 1, minWidth: 0, display: 'flex' }}>
        {middleButtons}
      </div>

      <div className = {Style.getStyleClassName({ ...sideStyle, justifyContent: 'end' })}>
        {rightButtons}
      </div>
    </div>
  );
};

export default SubNavBar;
