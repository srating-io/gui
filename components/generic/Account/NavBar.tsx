'use client';

import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import NavTabs from '@/components/generic/NavTabs';
import { useTheme } from '@esmalley/react-material-ui';

const getNavHeaderHeight = () => {
  return 48;
};

export { getNavHeaderHeight };

const NavBar = () => {
  const theme = useTheme();
  const navigation = useNavigation();

  const view = useAppSelector((state) => state.userReducer.view) || 'subscriptions';
  const tabs = [
    { value: 'subscriptions', label: 'Subscriptions' },
    { value: 'fantasy', label: 'Fantasy' },
    { value: 'settings', label: 'Settings' },
  ];

  return (
    <NavTabs
      options = {tabs}
      value = {view}
      onChange = {(value) => navigation.userView({ view: value })}
      ariaLabel = 'Account views'
      backgroundColor = {theme.background.main}
    />
  );
};

export default NavBar;
