'use client';

import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';
import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavTabs from '@/components/generic/NavTabs';
import { useTheme } from '@esmalley/react-material-ui';


const getNavHeaderHeight = () => {
  return 48;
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
  const theme = useTheme();
  const navigation = useNavigation();

  const storeView = useAppSelector((state) => state.coachReducer.view);

  // the selector is read first on purpose - putting it after `||` would call a hook conditionally
  const view = serverView || storeView || 'trends';
  const tabs = [
    { value: 'trends', label: 'Trends' },
    { value: 'seasons', label: 'Seasons' },
  ];

  const backgroundColor = theme.header.main;

  return (
    <>
      <NavTabs
        options = {tabs}
        value = {view}
        onChange = {(value) => navigation.coachView({ view: value })}
        ariaLabel = 'Coach views'
        backgroundColor = {backgroundColor}
        top = {getMarginTop() + getHeaderHeight()}
      />
      {/* <SubNavBar view = {view} /> */}
    </>
  );
};

export default NavBar;
