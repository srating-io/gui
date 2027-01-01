'use client';

import { getHeaderHeight } from './Header/ClientWrapper';
import { getNavHeaderHeight } from './NavBar';
import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import { LinearProgress, useTheme } from '@esmalley/react-material-ui';

const Loading = () => {
  const theme = useTheme();
  const heightToRemove = getHeaderHeight() + getNavHeaderHeight() + footerNavigationHeight + headerBarHeight + 20;

  return (
    <div style = {{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      height: `calc(100vh - ${heightToRemove}px)`,
    }}>
      <LinearProgress color = {theme.secondary.main} containerStyle = {{ width: '50%' }} />
    </div>
  );
};

export default Loading;
