'use client';

import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';
import { useAppSelector } from '@/redux/hooks';
import HelperGame from '@/components/helpers/Game';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavTabs from '@/components/generic/NavTabs';
import { TabOption, Tabs, useTheme } from '@esmalley/react-material-ui';


const getNavHeaderHeight = () => {
  return 48;
};

const getSubNavHeaderHeight = () => 48;

export { getNavHeaderHeight, getSubNavHeaderHeight };

const NavBar = () => {
  const navigation = useNavigation();
  const theme = useTheme();

  const game = useAppSelector((state) => state.gameReducer.game);

  const Game = new HelperGame({
    game,
  });

  const view = useAppSelector((state) => state.gameReducer.view) || (Game.isInProgress() || Game.isFinal() ? 'game_details' : 'matchup');
  const subview = useAppSelector((state) => state.gameReducer.subview) || (view === 'game_details' ? 'boxscore' : null) || (view === 'trends' ? 'stat_compare' : null);

  const tabs: TabOption<string>[] = [
    { value: 'matchup', label: 'Matchup' },
    { value: 'trends', label: 'Trends' },
  ];

  if (Game.isInProgress() || Game.isFinal()) {
    tabs.unshift({ value: 'game_details', label: 'Game details' });
  }

  let subTabs: TabOption<string>[] = [];

  if (view === 'game_details') {
    subTabs = [
      { value: 'boxscore', label: 'Boxscore' },
      { value: 'charts', label: 'Charts' },
      { value: 'pbp', label: 'Play by play' },
    ];
  } else if (view === 'trends') {
    subTabs = [
      { value: 'stat_compare', label: 'Stat compare' },
      { value: 'previous_matchups', label: 'Prev. Matchups' },
      { value: 'odds', label: 'Lines' },
      { value: 'momentum', label: 'Momentum' },
    ];
  }

  const backgroundColor = theme.header.main;

  return (
    <>
      <NavTabs
        options = {tabs}
        value = {view}
        onChange = {(value) => navigation.gameView({ view: value })}
        ariaLabel = 'Game views'
        backgroundColor = {backgroundColor}
        top = {getMarginTop() + getHeaderHeight()}
      />
      <Tabs
        // a new view brings a new row, which should not scroll over from the old one
        key = {view}
        options = {subTabs}
        value = {subview}
        onChange = {(value) => navigation.gameView({ subview: value })}
        ariaLabel = 'Game details'
        style = {{ marginTop: getNavHeaderHeight(), width: '100%', justifyContent: 'safe center' }}
      />
    </>
  );
};

export default NavBar;
