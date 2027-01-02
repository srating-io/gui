'use client';

import { TabOption, Tabs, useTheme } from '@esmalley/react-material-ui';
import { Style } from '@esmalley/ts-utils';

export const navBarHeight = 48;

/**
 * The row of tabs under a page header. `main` is the page's views, `sub` is the row below it.
 */
const NavBar = <T extends string | number>(
  {
    tabs,
    selected,
    onChange,
    top,
    variant = 'main',
    fixed = true,
    left = null,
    right = null,
    buttonStyle = {},
  }:
  {
    tabs: TabOption<T>[];
    selected: T | null | undefined;
    /** only called for a tab that is not already selected */
    onChange: (value: NoInfer<T>) => void;
    top?: number;
    variant?: 'main' | 'sub';
    /** false leaves the row in the page, so it scrolls away */
    fixed?: boolean;
    left?: React.ReactNode;
    right?: React.ReactNode;
    buttonStyle?: React.CSSProperties;
  },
) => {
  const theme = useTheme();
  const backgroundColor = variant === 'main' ? theme.header.main : theme.background.main;
  const hasSides = !!(left || right);

  // phones get narrow side columns so the tabs between them keep their full labels
  const wide = '@media (min-width:600px)';

  const barStyle = {
    ...Style.getNavBar(),
    height: navBarHeight,
    alignItems: 'center',
    // the tabs scroll, not the bar, so the side buttons stay put
    overflowX: 'hidden',
    backgroundColor,
    ...(fixed ? { left: 0, top } : { position: 'static' }),
    ...(hasSides ? { padding: '0px 8px', [wide]: { padding: '0px 20px' } } : {}),
  };

  // equal on both ends, which keeps the tabs centered when only one has buttons
  const sideStyle = {
    minWidth: 40,
    flexShrink: 0,
    display: 'flex',
    [wide]: { minWidth: 75 },
  };

  return (
    <div className = {Style.getStyleClassName(barStyle)}>
      {hasSides ? <div className = {Style.getStyleClassName(sideStyle)}>{left}</div> : null}
      <Tabs
        options = {tabs}
        value = {selected}
        onChange = {onChange}
        // safe, or an overflowing first tab is pushed out of scroll reach
        style = {{ flex: 1, minWidth: 0, justifyContent: 'safe center', boxShadow: 'none' }}
        tabStyle = {{ backgroundColor }}
        buttonStyle = {buttonStyle}
      />
      {hasSides ? <div className = {Style.getStyleClassName({ ...sideStyle, justifyContent: 'end' })}>{right}</div> : null}
    </div>
  );
};

export default NavBar;
