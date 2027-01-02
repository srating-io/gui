'use client';

import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';
import { CompareView, getTabs, resolveView } from './views';
import useSelection, { CompareSelection } from './useSelection';
import { useAppSelector } from '@/redux/hooks';
import { useScrollContext } from '@/contexts/scrollContext';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavBarBase, { navBarHeight } from '@/components/generic/NavBar';

const getNavHeaderHeight = () => navBarHeight;

export { getNavHeaderHeight };

/** `serverView` and `initial` stand in until the store is seeded, see useSelection. */
const NavBar = (
  { organization_id, view: serverView, initial }:
  { organization_id: string; view: CompareView; initial: CompareSelection; },
) => {
  const navigation = useNavigation();
  const scrollRef = useScrollContext();

  const storeView = useAppSelector((state) => state.compareReducer.view);
  const storeSubview = useAppSelector((state) => state.compareReducer.subview);
  const seeded = useAppSelector((state) => Boolean(state.compareReducer.season));
  const { home_team_id, away_team_id } = useSelection(initial);

  const view = seeded ? resolveView({ view: storeView, subview: storeSubview, organization_id }).view : serverView;

  const handleView = (value: CompareView) => {
    if (scrollRef && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }

    navigation.compareView({ view: value });
  };

  if (!home_team_id || !away_team_id) {
    return null;
  }

  return <NavBarBase tabs = {getTabs(organization_id)} selected = {view} onChange = {handleView} top = {getMarginTop() + getHeaderHeight()} />;
};

export default NavBar;
