'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

import AppsIcon from '@esmalley/react-material-icons/Apps';
import { headerBarHeight } from '@/components/generic/Header';
import { Typography, useTheme } from '@esmalley/react-material-ui';
import { Style } from '@esmalley/ts-utils';

import { getMaxWidth } from '../Home/ContentsWrapper';
import FeatureLink from './FeatureLink';
import { features, getFeaturePath } from './features';
import { featureIcons, getFeatureColor } from './icons';

/**
 * Every feature, one click away, stuck under the header on every feature page. It sits in the route's
 * layout so it stays put, scroll position and all, while the page under it changes.
 */
const FeatureNav = () => {
  const theme = useTheme();
  const pathName = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  // on a phone the tabs run off the side, so bring the open one to the middle
  useEffect(() => {
    const bar = ref.current;
    const open = bar?.querySelector<HTMLElement>('[data-open="true"]');

    if (bar && open) {
      bar.scrollLeft += open.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - open.offsetWidth) / 2;
    }
  }, [pathName]);

  const barStyle = {
    position: 'sticky',
    top: 56,
    zIndex: 1100,
    backgroundColor: theme.background.main,
    borderBottom: `1px solid ${theme.grey[theme.mode === 'dark' ? 800 : 400]}`,
    '@media (min-width: 600px)': { top: headerBarHeight },
  };

  const listStyle = {
    display: 'flex',
    maxWidth: getMaxWidth(),
    margin: '0px auto',
    overflowX: 'auto',
    scrollbarWidth: 'none',
  };

  const tabs = [
    { path: '/features', name: 'All', Icon: AppsIcon, color: theme.primary.main },
    ...features.map((feature) => ({
      path: getFeaturePath(feature.slug),
      name: feature.name,
      Icon: featureIcons[feature.slug],
      color: getFeatureColor(theme, feature.slug),
    })),
  ];

  return (
    <nav aria-label = 'Features' className = {Style.getStyleClassName(barStyle)}>
      <div ref = {ref} className = {Style.getStyleClassName(listStyle)}>
        {tabs.map(({ path, name, Icon, color }) => {
          const open = path === pathName;

          return (
            <div key = {path} data-open = {open} style = {{ flex: '1 0 auto' }}>
              <FeatureLink
                href = {path}
                current = {open}
                style = {{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '12px 12px 10px 12px',
                  borderBottom: `3px solid ${open ? color : 'transparent'}`,
                }}
              >
                <>
                  <Icon style = {{ fontSize: 20, color }} />
                  <Typography type = 'body2' style = {{ color: open ? theme.text.primary : theme.text.secondary, fontWeight: open ? 600 : 400, whiteSpace: 'nowrap' }}>{name}</Typography>
                </>
              </FeatureLink>
            </div>
          );
        })}
      </div>
    </nav>
  );
};

export default FeatureNav;
