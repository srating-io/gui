'use client';

import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';
import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavBarBase, { navBarHeight } from '@/components/generic/NavBar';

const getNavHeaderHeight = () => navBarHeight;

export { getNavHeaderHeight };

const tabs = [
  { value: 'standings', label: 'Standings' },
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
const NavBar = ({ view: serverView }: { view?: string }) => {
  const navigation = useNavigation();

  const storeView = useAppSelector((state) => state.conferenceReducer.view);

  // the selector is read first on purpose - putting it after `||` would call a hook conditionally
  const view = serverView || storeView || 'standings';

  return (
    <NavBarBase
      tabs = {tabs}
      selected = {view}
      onChange = {(value) => navigation.conferenceView({ view: value })}
      top = {getMarginTop() + getHeaderHeight()}
    />
  );
};

export default NavBar;
