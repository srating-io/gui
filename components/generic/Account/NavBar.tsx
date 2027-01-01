'use client';

import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavBarBase, { navBarHeight } from '@/components/generic/NavBar';

const getNavHeaderHeight = () => navBarHeight;

export { getNavHeaderHeight };

const tabs = [
  { value: 'subscriptions', label: 'Subscriptions' },
  { value: 'favorites', label: 'Favorites' },
  { value: 'fantasy', label: 'Fantasy' },
  { value: 'settings', label: 'Settings' },
];

const NavBar = () => {
  const navigation = useNavigation();
  const view = useAppSelector((state) => state.userReducer.view) || 'subscriptions';

  return <NavBarBase tabs = {tabs} selected = {view} onChange = {(value) => navigation.userView({ view: value })} />;
};

export default NavBar;
