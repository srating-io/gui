'use client';

import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';
import { useAppSelector } from '@/redux/hooks';
import HelperGame from '@/components/helpers/Game';
import Organization from '@/components/helpers/Organization';
import { TabOption } from '@esmalley/react-material-ui';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavBarBase, { navBarHeight } from '@/components/generic/NavBar';


const getNavHeaderHeight = () => navBarHeight;

const getSubNavHeaderHeight = () => navBarHeight;

export { getNavHeaderHeight, getSubNavHeaderHeight };

const NavBar = () => {
  const navigation = useNavigation();

  const game = useAppSelector((state) => state.gameReducer.game);

  const Game = new HelperGame({
    game,
  });

  const hasStarted = Game.isInProgress() || Game.isFinal();

  const view = useAppSelector((state) => state.gameReducer.view) || (hasStarted ? 'game_details' : 'matchup');
  const storeSubview = useAppSelector((state) => state.gameReducer.subview);

  const tabs: TabOption<string>[] = [
    ...(hasStarted ? [{ value: 'game_details', label: 'Game details' }] : []),
    { value: 'matchup', label: 'Matchup' },
    { value: 'trends', label: 'Trends' },
  ];

  let subTabs: TabOption<string>[] = [];
  let defaultSubview: string | null = null;

  if (view === 'game_details') {
    defaultSubview = 'boxscore';
    subTabs = [
      { value: 'boxscore', label: 'Boxscore' },
      { value: 'charts', label: 'Charts' },
      { value: 'pbp', label: 'Play by play' },
    ];
  } else if (view === 'trends') {
    defaultSubview = 'stat_compare';
    subTabs = [
      { value: 'stat_compare', label: 'Stat compare' },
      { value: 'previous_matchups', label: 'Prev. Matchups' },
      { value: 'odds', label: 'Lines' },
      { value: 'momentum', label: 'Momentum' },
    ];
  } else if (view === 'matchup') {
    defaultSubview = 'team';
    subTabs = [
      { value: 'team', label: 'Team' },
      { value: 'player', label: 'Players' },
      // the scouting report reads basketball stats, and is tuned to the college game
      ...(game.organization_id === Organization.getCBBID() ? [{ value: 'scouting', label: 'Scouting' }] : []),
      { value: 'info', label: 'Info' },
    ];
  }

  return (
    <>
      <NavBarBase
        tabs = {tabs}
        selected = {view}
        onChange = {(value) => navigation.gameView({ view: value })}
        top = {getMarginTop() + getHeaderHeight()}
      />
      {/* the bar above is fixed, so the row in the page has to clear it */}
      <div style = {{ marginTop: getNavHeaderHeight() }}>
        <NavBarBase
          variant = 'sub'
          fixed = {false}
          tabs = {subTabs}
          selected = {storeSubview || defaultSubview}
          onChange = {(value) => navigation.gameView({ subview: value })}
        />
      </div>
    </>
  );
};

export default NavBar;
