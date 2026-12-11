'use client';

import { getNavHeaderHeight } from '../NavBar';
import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import { footerHeight } from '@/components/generic/Footer';
import Settings from './Settings';
import Subscriptions from './Subscriptions';
import { useAppSelector } from '@/redux/hooks';
import Fantasy from './Fantasy';
import Favorites from './Favorites';
import { LinearProgress, useTheme } from '@esmalley/react-material-ui';




/**
 * The main wrapper div for all the contents
 */
const Contents = ({ children }): React.JSX.Element => {
  return (
    <div style = {{ margin: '0px 5px' }}>
      {children}
    </div>
  );
};


const ClientSkeleton = () => {
  const theme = useTheme();
  const paddingTop = getNavHeaderHeight();

  const heightToRemove = paddingTop + footerNavigationHeight + headerBarHeight + footerHeight;
  return (
    <Contents>
      <div style = {{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: `calc(100vh - ${heightToRemove}px)`,
      }}>
        <LinearProgress color = {theme.secondary.main} containerStyle={{ width: '50%' }} />
      </div>
    </Contents>
  );
};

const Client = () => {
  const view = useAppSelector((state) => state.userReducer.view);
  const loadedAccount = useAppSelector((state) => state.userReducer.loadedAccount);

  if (!loadedAccount) {
    return <ClientSkeleton />;
  }

  return (
    <Contents>
      {view === 'subscriptions' ? <Subscriptions /> : ''}
      {view === 'favorites' ? <Favorites /> : ''}
      {view === 'fantasy' ? <Fantasy /> : ''}
      {view === 'settings' ? <Settings /> : ''}
    </Contents>
  );
};

export { Client, ClientSkeleton };
