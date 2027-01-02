'use client';

import { useState, useTransition } from 'react';
import { useRouter, usePathname } from 'next/navigation';
// import { Link } from 'next/link';


// Icons
import MenuIcon from '@esmalley/react-material-icons/Menu';
import AccountCircle from '@esmalley/react-material-icons/AccountCircle';
import SearchIcon from '@esmalley/react-material-icons/Search';
import ArrowBackIcon from '@esmalley/react-material-icons/ArrowBack';
import QueryStatsIcon from '@esmalley/react-material-icons/QueryStats';
// import Settings from '@esmalley/react-material-icons/Settings';
import Logout from '@esmalley/react-material-icons/Logout';
import AccountCircleIcon from '@esmalley/react-material-icons/AccountCircle';
import ShoppingCartIcon from '@esmalley/react-material-icons/ShoppingCart';
import SportsEsportsIcon from '@esmalley/react-material-icons/SportsEsports';
import NotificationsIcon from '@esmalley/react-material-icons/Notifications';
import DashboardIcon from '@esmalley/react-material-icons/Dashboard';

import sratingLogo from '../../public/favicon-32x32.png';

import Sidebar from './Sidebar';
import Search from './Search';
import AccountHandler from '@/components/generic/AccountHandler';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { reset } from '@/redux/features/compare-slice';
import { setLoading } from '@/redux/features/loading-slice';
import OrganizationPicker from './OrganizationPicker';
import Organization from '../helpers/Organization';
import { isAdmin } from '../helpers/Admin';
import { setDataKey } from '@/redux/features/user-slice';
import General from '../helpers/General';
import Notifications from './Notifications';
import { useNavigation } from '../hooks/useNavigation';
import {
  AppBar, Button, Drawer, IconButton, Menu, MenuDivider, MenuOption, Tooltip, useTheme, useWindowDimensions,
} from '@esmalley/react-material-ui';


// todo hook up settings with router

export const headerBarHeight = 64;

const Header = () => {
  const navigation = useNavigation();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const validSession = useAppSelector((state) => state.userReducer.isValidSession);
  const user = useAppSelector((state) => state.userReducer.user);
  const notifications = useAppSelector((state) => state.userReducer.notifications);
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const path = Organization.getPath({ organizations, organization_id });


  const activeNotifications = Object.values(notifications || {}).filter((r) => {
    if (r.cleared) {
      return false;
    }

    return true;
  });

  const router = useRouter();
  const pathName = usePathname();
  const { width } = useWindowDimensions();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [fullSearch, setFullSearch] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [viewNotifications, setViewNotifications] = useState(false);

  const [anchorEl, setAnchorEl] = useState(null);

  const logoPrimaryColor = General.getLogoColorPrimary();
  const logoSecondaryColor = General.getLogoColorSecondary();


  const handleHome = (e: React.MouseEvent) => {
    // leave open in new tab to the browser
    if (e.metaKey || e.ctrlKey || e.shiftKey) {
      return;
    }

    e.preventDefault();

    if (pathName !== '/') {
      dispatch(setLoading(true));
      startTransition(() => {
        router.push('/');
      });
    }
  };

  const handleCompare = () => {
    if (pathName !== `/${path}/compare`) {
      dispatch(setLoading(true));
      dispatch(reset());
      startTransition(() => {
        router.push(`/${path}/compare`);
      });
    }
  };


  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };


  const handleAccount = () => {
    handleClose();
    if (validSession) {
      if (pathName !== '/account') {
        navigation.user('/account?view=settings');
      } else if (pathName === '/account') {
        navigation.userView({ view: 'settings' });
      }

      return;
    }
    setAccountOpen(true);
  };

  const handleAccountSubscriptions = () => {
    handleClose();
    if (validSession) {
      if (pathName !== '/account') {
        navigation.user('/account?view=subscriptions');
      } else if (pathName === '/account') {
        navigation.userView({ view: 'subscriptions' });
      }

      return;
    }
    setAccountOpen(true);
  };

  const handleAccountFantasy = () => {
    handleClose();
    if (validSession) {
      if (pathName !== '/account') {
        navigation.user('/account?view=fantasy');
      } else if (pathName === '/account') {
        navigation.userView({ view: 'fantasy' });
      }

      return;
    }
    setAccountOpen(true);
  };

  /**
   * The dashboard is admin only, but the gate is the api's, not this menu's. The entry is hidden
   * from everyone else because it would be useless to them, not because hiding it protects
   * anything -- `/dashboard` renders its shell for whoever types it and the panels come back empty.
   */
  const handleDashboard = () => {
    handleClose();

    if (pathName !== '/dashboard') {
      startTransition(() => {
        router.push('/dashboard');
      });
    }
  };

  const handleAccountClose = () => {
    setAccountOpen(false);
  };

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
    dispatch(setDataKey({ key: 'session_id', value: null }));
    dispatch(setDataKey({ key: 'isValidSession', value: false }));
    startTransition(() => {
      router.push('/');
    });
  };

  const toggleViewNotifications = () => {
    setViewNotifications(!viewNotifications);
  };


  const logoStyle: React.CSSProperties = {
    // 'fontFamily': 'Consolas',
    // 'fontFamily': 'Courier New',
    fontWeight: 600,
    fontSize: '20px',
    fontStyle: 'italic',
    display: 'flex',
    alignItems: 'center',
    textDecoration: 'none',
  };

  const shrinkName = width <= 425;
  const compactSearch = width < 625;

  const menuOptions: MenuOption[] = [
    {
      value: 'account',
      selectable: true,
      label: 'My account',
      onSelect: handleAccount,
      icon: <AccountCircleIcon style = {{ fontSize: 20 }} />,
    },
    {
      value: 'subscriptions',
      selectable: true,
      label: 'My subscriptions',
      onSelect: handleAccountSubscriptions,
      icon: <ShoppingCartIcon style = {{ fontSize: 20 }} />,
    },
    {
      value: 'fantasy',
      selectable: true,
      label: 'My fantasy leagues',
      onSelect: handleAccountFantasy,
      icon: <SportsEsportsIcon style = {{ fontSize: 20 }} />,
    },
    ...(validSession && isAdmin(user) ? [{
      value: 'dashboard',
      selectable: true,
      label: 'Dashboard',
      onSelect: handleDashboard,
      icon: <DashboardIcon style = {{ fontSize: 20 }} />,
    }] : []),
    {
      value: null,
      selectable: false,
      customLabel: <MenuDivider />,
    },
    {
      value: 'notifications',
      selectable: true,
      label: activeNotifications.length ? `Notifications (${activeNotifications.length})` : 'Notifications',
      onSelect: toggleViewNotifications,
      icon: <NotificationsIcon style = {{ fontSize: 20, color: (activeNotifications.length ? theme.red[700] : theme.text.primary) }} />,
    },
    {
      value: 'logout',
      selectable: true,
      label: 'Logout',
      onSelect: handleLogout,
      icon: <Logout style = {{ fontSize: 20 }} />,
    },
  ];

  const closeSearch = () => {
    setFullSearch(false);
  };

  const iconStyle = { fontSize: 24 };

  // the bar is blue in light mode and grey in dark, so what sits on it cannot take the page's colors
  const isLight = theme.mode === 'light';
  const barStyle = { backgroundColor: theme.header.main };
  const buttonStyle = { color: '#fff' };
  const actionStyle = { color: isLight ? '#fff' : theme.info.main };

  const leading = (
    <>
      <IconButton aria-label = 'Menu' onClick = {toggleDrawer} containerStyle = {{ margin: '0px 4px' }} style = {buttonStyle} value = 'sidebar' icon = {<MenuIcon style = {iconStyle} />} />
      <a href = '/' aria-label = 'SRATING' style = {logoStyle} onClick = {handleHome}>
        {width > 425 ? <img src={sratingLogo.src} alt = '' width = '20' height = '20' style = {{ marginRight: 5 }} /> : ''}
        <span style = {{ color: isLight ? '#fff' : logoPrimaryColor }}>S</span><span style = {{ color: isLight ? '#31ff00' : logoSecondaryColor }}>R{shrinkName ? '' : 'ATING'}</span>
      </a>
      <OrganizationPicker />
    </>
  );

  const actions = (
    <>
      {width > 320 ? <Tooltip onClickRemove text = {'Compare tool'}><IconButton aria-label = 'Compare tool' onClick={handleCompare} style = {actionStyle} value = 'compare' icon = {<QueryStatsIcon style = {iconStyle} />} /></Tooltip> : ''}
      {compactSearch ? <IconButton aria-label = 'Search' onClick={() => { setFullSearch(true); }} style = {actionStyle} value = 'search' icon = {<SearchIcon style = {iconStyle} />} /> : ''}
      {
        validSession ?
          <>
            <IconButton aria-label = 'Account' onClick={handleMenu} style = {buttonStyle} value = 'account' icon = {<AccountCircle style = {iconStyle} />} badge={activeNotifications.length} />
            <Menu
              anchor={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              options={menuOptions}
            />
          </> :
          <Button containerStyle = {{ marginRight: 8 }} buttonStyle = {{ ...buttonStyle, backgroundColor: isLight ? theme.secondary.main : theme.success.dark }} onClick={handleAccount} title = {(width > 550 ? 'Signup / Login' : 'Login')} value = 'login' />
      }
    </>
  );

  return (
    <>
      {
        compactSearch && fullSearch ?
          <AppBar
            position = 'fixed'
            style = {barStyle}
            leading = {<IconButton aria-label = 'Close search' onClick = {closeSearch} style = {buttonStyle} value = 'back' icon = {<ArrowBackIcon style = {iconStyle} />} />}
          >
            <Search onRouter = {closeSearch} focus = {true} />
          </AppBar> :
          <AppBar position = 'fixed' style = {barStyle} leading = {leading} actions = {actions}>
            {compactSearch ? '' : <div style = {{ maxWidth: 360, marginLeft: 'auto' }}><Search focus = {false} /></div>}
          </AppBar>
      }
      <Drawer
        open={drawerOpen}
        onClose={toggleDrawer}
        ariaLabel = 'Menu'
      >
        <Sidebar onClick = {toggleDrawer} />
      </Drawer>
      <AccountHandler open = {accountOpen} closeHandler = {handleAccountClose} />
      <Notifications open = {viewNotifications} closeHandler={() => setViewNotifications(false)} />
    </>
  );
};

export default Header;
