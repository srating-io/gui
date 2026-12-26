'use client';

import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';
import { getNavHeaderHeight } from './NavBar';
import { useAppSelector } from '@/redux/hooks';
import { Style } from '@esmalley/ts-utils';
import { useNavigation } from '@/components/hooks/useNavigation';
import { Tabs, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';

const getSubNavHeaderHeight = () => {
  const view = useAppSelector((state) => state.playerReducer.view);
  if (view === 'gamelog') {
    return 48;
  }
  return 0;
};

export { getSubNavHeaderHeight };

const SubNavBar = ({ view }) => {
  const navigation = useNavigation();
  const theme = useTheme();
  const { width } = useWindowDimensions();

  const season = useAppSelector((state) => state.playerReducer.season);
  const player_team_seasons = useAppSelector((state) => state.playerReducer.player_team_seasons);

  const subview = useAppSelector((state) => state.playerReducer.subview) || season;
  const seasons = [...new Set(
    Object.values(player_team_seasons).map((r) => r.season),
  )];

  let tabOrder: number[] = [];

  if (view === 'gamelog') {
    tabOrder = seasons.sort((a, b) => b - a);
  }

  const subHeaderHeight = getSubNavHeaderHeight();

  const minSubBarWidth = 10;

  const subHeaderStyle: React.CSSProperties = {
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
    padding: '0px 20px',
  };

  const leftButtons: React.JSX.Element[] = [];
  const middleButtons: React.JSX.Element[] = [];
  const rightButtons: React.JSX.Element[] = [];

  if (tabOrder.length) {
    middleButtons.push(
      <Tabs
        key = 'seasons'
        options = {tabOrder.map((value) => ({ value, label: value.toString() }))}
        value = {subview ? +subview : season}
        onChange = {(value) => navigation.playerView({ subview: value.toString() })}
        ariaLabel = 'Seasons'
        style = {{ width: '100%', justifyContent: 'safe center' }}
        buttonStyle = {width <= 425 ? { minWidth: 50 } : {}}
      />,
    );
  }

  return (
    <div className={Style.getStyleClassName(subHeaderStyle)}>
      <div style = {{ minWidth: minSubBarWidth, display: 'flex' }}>
        {leftButtons}
      </div>

      <div style = {{ minWidth: minSubBarWidth, display: 'flex' }}>
        {middleButtons}
      </div>

      <div style = {{ minWidth: minSubBarWidth, display: 'flex', justifyContent: 'end' }}>
        {rightButtons}
      </div>
    </div>
  );
};

export default SubNavBar;
