'use client';

import { useAppSelector } from '@/redux/hooks';
import { Style } from '@esmalley/ts-utils';
import { useNavigation } from '@/components/hooks/useNavigation';
import { Tabs, useTheme } from '@esmalley/react-material-ui';
import BackButton from '@/components/generic/BackButton';

const getNavHeaderHeight = () => {
  return 48;
};

export { getNavHeaderHeight };

/**
 * How much room the back button gets on either end of the row. The right end is empty and only
 * there to balance it, which is what keeps the tabs centered whether or not back is showing.
 */
const backSlotWidth = 40;


const NavBar = () => {
  const theme = useTheme();
  const navigation = useNavigation();

  const view = useAppSelector((state) => state.dashboardReducer.view) || 'overview';
  const audit_gui_id = useAppSelector((state) => state.dashboardReducer.audit_gui_id);

  const tabs = [
    { value: 'overview', label: 'Overview' },
    { value: 'errors', label: 'Errors' },
    { value: 'logs', label: 'Logs' },
    { value: 'traffic', label: 'API traffic' },
    { value: 'revenue', label: 'Revenue' },
    { value: 'keys', label: 'API keys' },
    { value: 'dictionary', label: 'Dictionary' },
  ];


  const handleView = (newView: string) => {
    if (newView === 'dictionary') {
      navigation.getRouter().push('/dictionary');
      return;
    }

    navigation.dashboardView({ view: newView });
  };

  /**
   * The error panel is the only one that drills into a row, so it is the only one with somewhere to
   * go back to. Every other panel is already the top of its own view.
   */
  const showBack = !!(view === 'errors' && audit_gui_id);

  /**
   * The scroll moves off the row and onto the tab strip. The tabs are what overflow a narrow screen,
   * and back belongs against the left edge the whole time rather than scrolling away with them.
   */
  const divStyle = Style.getStyleClassName({
    ...Style.getNavBar(),
    justifyContent: 'space-between',
    alignItems: 'center',
    overflowX: 'hidden',
    backgroundColor: theme.background.main,
  });

  const slotStyle: React.CSSProperties = {
    display: 'flex',
    flex: `0 0 ${backSlotWidth}px`,
  };

  const tabsStyle: React.CSSProperties = {
    flex: '1 1 auto',
    minWidth: 0,
    // plain center cuts the first tabs off when the row overflows
    justifyContent: 'safe center',
  };

  return (
    <>
      <div className={divStyle}>
        <div style = {slotStyle}>{showBack ? <BackButton /> : ''}</div>
        <Tabs options = {tabs} value = {view} onChange = {handleView} ariaLabel = 'Dashboard panels' style = {tabsStyle} />
        <div style = {slotStyle}></div>
      </div>
    </>
  );
};

export default NavBar;
