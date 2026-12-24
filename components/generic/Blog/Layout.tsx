'use client';

import React, { useEffect, useState } from 'react';

import ChevronLeftIcon from '@esmalley/react-material-icons/ChevronLeft';
import FormatListBulletedIcon from '@esmalley/react-material-icons/FormatListBulleted';

import Sidebar from './Sidebar';
import type { BlogPostMeta } from '@/lib/blog';
import { headerBarHeight } from '@/components/generic/Header';
import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { Style } from '@esmalley/ts-utils';
import { IconButton, Tooltip, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';

/**
 * Below this the sidebar defaults closed and opens over the full width instead of
 * sitting beside the article, which would leave it too narrow to read.
 */
const getBreakPoint = () => 900;

const railWidth = 220;

/** Matches the padding on the app/blog route wrappers. */
const pagePadding = 20;

// the server cannot measure the window, so css picks the default layout and both renders match
const wide = `@media (min-width: ${getBreakPoint()}px)`;

const Layout = (
  {
    sidebarPosts,
    total,
    activeId,
    children,
  }:
  {
    sidebarPosts: BlogPostMeta[];
    total: number;
    activeId?: string;
    children: React.ReactNode;
  },
) => {
  const theme = useTheme();
  const { width } = useWindowDimensions();

  const compact = (width < getBreakPoint());

  // null is the default for the screen size: open when wide, closed when narrow
  const [open, setOpen] = useState<boolean | null>(null);

  // Reset the default only when the break point is actually crossed, otherwise a
  // manual toggle would be stomped on every resize tick.
  useEffect(() => {
    setOpen(null);
  }, [compact]);

  // The app scrolls inside .overlay_scroller, not the window, and the fixed header
  // overlays the top of it. The sidebar starts pagePadding below the header, so it has
  // to stick at exactly that offset -- sticking at the header height alone lets it
  // drift up by the padding before catching, which reads as a stutter on scroll.
  const getSticky = (headerHeight: number) => ({
    top: headerHeight + pagePadding,
    maxHeight: `calc(100vh - ${headerHeight + pagePadding + footerNavigationHeight}px)`,
  });

  const getToggle = (opens: boolean) => (
    <Tooltip onClickRemove text = {opens ? 'Show posts' : 'Hide posts'}>
      <IconButton
        onClick = {() => setOpen(opens)}
        value = 'toggle_posts'
        icon = {opens ? <FormatListBulletedIcon size = {20} /> : <ChevronLeftIcon size = {20} />}
      />
    </Tooltip>
  );

  const containerStyle = {
    display: 'flex',
    // alignItems flex-start is required, otherwise the sidebar stretches to the
    // full row height and sticky has no range to travel in.
    alignItems: 'flex-start',
    flexDirection: open ? 'column' : 'row',
    gap: 8,
    width: '100%',
    [wide]: { flexDirection: 'row', gap: open === false ? 8 : 24 },
  };

  const navStyle = {
    flex: '0 0 auto',
    width: open ? '100%' : 'auto',
    position: 'sticky',
    ...getSticky(56),
    overflowY: 'auto',
    // Opaque, or the article scrolls through the sidebar behind it.
    backgroundColor: theme.background.main,
    zIndex: 1,
    paddingBottom: 5,
    '@media (min-width: 600px)': getSticky(headerBarHeight),
    [wide]: { width: 'auto', flex: open === false ? '0 0 auto' : `0 0 ${railWidth}px` },
  };

  return (
    <div className = {Style.getStyleClassName(containerStyle)}>
      <nav className = {Style.getStyleClassName(navStyle)}>
        {
          open !== false ?
            <div className = {Style.getStyleClassName({ display: open ? 'block' : 'none', [wide]: { display: 'block' } })}>
              <div style = {{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography type = 'subtitle2' style = {{ paddingLeft: 10, color: theme.text.secondary }}>Posts</Typography>
                {getToggle(false)}
              </div>
              {/* on a phone the list covers the article, so the default gets it out of the way once a post is picked */}
              <Sidebar sidebarPosts = {sidebarPosts} total = {total} activeId = {activeId} onNavigate = {() => setOpen(null)} />
            </div> :
            ''
        }
        {
          !open ?
            <div className = {Style.getStyleClassName({ display: 'block', [wide]: { display: open === false ? 'block' : 'none' } })}>
              {getToggle(true)}
            </div> :
            ''
        }
      </nav>
      <div style = {{ flex: 1, minWidth: 0, width: '100%' }}>
        {children}
      </div>
    </div>
  );
};

export default Layout;
