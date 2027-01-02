'use client';

import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';
import { getNavHeaderHeight } from './NavBar';
import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavBarBase, { navBarHeight } from '@/components/generic/NavBar';

const getSubNavHeaderHeight = () => {
  const view = useAppSelector((state) => state.playerReducer.view);
  if (view === 'gamelog') {
    return navBarHeight;
  }
  return 0;
};

export { getSubNavHeaderHeight };

const SubNavBar = ({ view }) => {
  const navigation = useNavigation();

  const season = useAppSelector((state) => state.playerReducer.season);
  const player_team_seasons = useAppSelector((state) => state.playerReducer.player_team_seasons);
  const subview = useAppSelector((state) => state.playerReducer.subview) || season;

  if (view !== 'gamelog') {
    return null;
  }

  const seasons = [...new Set(
    Object.values(player_team_seasons).map((r) => r.season),
  )].sort((a, b) => b - a);

  return (
    <NavBarBase
      // the seasons load after the first render, and the row only scrolls to the selected one on mount
      key = {seasons.length}
      variant = 'sub'
      tabs = {seasons.map((value) => ({ value, label: value.toString() }))}
      selected = {subview ? +subview : null}
      onChange = {(value) => navigation.playerView({ subview: value.toString() })}
      top = {getHeaderHeight() + getMarginTop() + getNavHeaderHeight()}
      buttonStyle = {{ minWidth: 50, '@media (min-width:426px)': { minWidth: 90 } } as React.CSSProperties}
    />
  );
};

export default SubNavBar;
