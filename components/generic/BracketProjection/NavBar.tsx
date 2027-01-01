'use client';

import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavBarBase, { navBarHeight } from '@/components/generic/NavBar';

const getNavHeaderHeight = () => navBarHeight;

export { getNavHeaderHeight };

const tabs = [
  { value: 'bracket', label: 'Bracket' },
  { value: 'bubble', label: 'Bubble' },
  { value: 'field', label: 'Field' },
];

/**
 * `view` is the view the server resolved from the url. The store is only ahead of it while a
 * clicked tab is loading, and reading it any sooner would not match the server's markup.
 */
const NavBar = ({ view: serverView }: { view: string }) => {
  const navigation = useNavigation();
  const storeView = useAppSelector((state) => state.bracketReducer.view);
  const loadingView = useAppSelector((state) => state.bracketReducer.loadingView);

  const view = loadingView ? storeView : serverView;

  return <NavBarBase tabs = {tabs} selected = {view} onChange = {(value) => navigation.bracketView({ view: value })} />;
};

export default NavBar;
