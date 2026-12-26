'use client';

import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';
import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavTabs from '@/components/generic/NavTabs';
import SubNavBar from './SubNavbar';
import { useTheme } from '@esmalley/react-material-ui';


const getNavHeaderHeight = () => {
  return 42;
};

export { getNavHeaderHeight };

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
  const theme = useTheme();
  const storeView = useAppSelector((state) => state.teamReducer.view);

  // the selector is read first on purpose - putting it after `||` would call a hook conditionally
  const view = serverView || storeView || 'schedule';

  const tabs = [
    { value: 'schedule', label: 'Schedule' },
    { value: 'stats', label: 'Stats / Roster' },
    { value: 'trends', label: 'Trends' },
  ];

  const backgroundColor = theme.header.main;

  return (
    <>
      <NavTabs
        options = {tabs}
        value = {view}
        onChange = {(value) => navigation.teamView({ view: value })}
        ariaLabel = 'Team views'
        backgroundColor = {backgroundColor}
        top = {getMarginTop() + getHeaderHeight()}
      />
      <SubNavBar view = {view} />
    </>
  );
};

export default NavBar;
