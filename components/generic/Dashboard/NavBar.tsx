'use client';

import { useAppSelector } from '@/redux/hooks';
import { Color } from '@esmalley/ts-utils';
import { useNavigation } from '@/components/hooks/useNavigation';
import { useTheme } from '@esmalley/react-material-ui';
import BackButton from '@/components/generic/BackButton';
import NavBarBase, { navBarHeight } from '@/components/generic/NavBar';

const getNavHeaderHeight = () => navBarHeight;

export { getNavHeaderHeight };

const tabs = [
  { value: 'overview', label: 'Overview' },
  { value: 'errors', label: 'Errors' },
  { value: 'logs', label: 'Logs' },
  { value: 'traffic', label: 'API traffic' },
  { value: 'revenue', label: 'Revenue' },
  { value: 'keys', label: 'API keys' },
  { value: 'dictionary', label: 'Dictionary' },
];

const NavBar = () => {
  const theme = useTheme();
  const navigation = useNavigation();

  const view = useAppSelector((state) => state.dashboardReducer.view) || 'overview';
  const audit_gui_id = useAppSelector((state) => state.dashboardReducer.audit_gui_id);

  const handleChange = (value: string) => {
    if (value === 'dictionary') {
      navigation.getRouter().push('/dictionary');
      return;
    }

    navigation.dashboardView({ view: value });
  };

  /**
   * The error panel is the only one that drills into a row, so it is the only one with somewhere to
   * go back to. Every other panel is already the top of its own view.
   */
  const showBack = !!(view === 'errors' && audit_gui_id);

  return (
    <NavBarBase
      tabs = {tabs}
      selected = {view}
      onChange = {handleChange}
      left = {showBack ? <BackButton color = {Color.getTextColor(theme.color.onSurfaceVariant, theme.header.main)} /> : null}
    />
  );
};

export default NavBar;
