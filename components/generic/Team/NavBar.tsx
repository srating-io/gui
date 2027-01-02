'use client';

import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';
import { useAppSelector } from '@/redux/hooks';
import SubNavBar from './SubNavbar';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavBarBase, { navBarHeight } from '@/components/generic/NavBar';

const getNavHeaderHeight = () => navBarHeight;

export { getNavHeaderHeight };

const tabs = [
  { value: 'schedule', label: 'Schedule' },
  { value: 'stats', label: 'Stats / Roster' },
  { value: 'trends', label: 'Trends' },
];

/**
 * `view` is the view the server resolved from the url.
 *
 * The store wins once the visitor has clicked a tab, so the highlight is still instant. It is
 * only the first render that needs the prop: `ReduxWrapper` seeds the view in an effect, so the
 * store is empty while the server renders and the markup marked the wrong tab selected -- which
 * React then had to throw away and regenerate.
 */
const NavBar = ({ view: serverView, staff = false }: { view?: string; staff?: boolean }) => {
  const navigation = useNavigation();

  const storeView = useAppSelector((state) => state.teamReducer.view);

  // the selector is read first on purpose - putting it after `||` would call a hook conditionally
  const view = serverView || storeView || 'schedule';

  return (
    <>
      <NavBarBase
        tabs = {staff ? [...tabs, { value: 'staff', label: 'Staff' }] : tabs}
        selected = {view}
        onChange = {(value) => navigation.teamView({ view: value })}
        top = {getMarginTop() + getHeaderHeight()}
      />
      <SubNavBar view = {view} />
    </>
  );
};

export default NavBar;
