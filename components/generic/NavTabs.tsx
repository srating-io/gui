'use client';

import { TabOption, Tabs } from '@esmalley/react-material-ui';
import { Style } from '@esmalley/ts-utils';


/**
 * The fixed bar of view tabs under a page header.
 */
const NavTabs = <T extends string>(
  {
    options,
    value,
    onChange,
    ariaLabel,
    backgroundColor,
    top,
  }:
  {
    options: TabOption<T>[];
    value: T | null;
    onChange: (value: NoInfer<T>) => void;
    ariaLabel: string;
    backgroundColor?: string;
    top?: number;
  },
) => {
  const barStyle: React.CSSProperties = {
    ...(Style.getNavBar() as React.CSSProperties),
    // plain center cuts the first tabs off when the row overflows
    justifyContent: 'safe center',
  };

  if (backgroundColor) {
    barStyle.backgroundColor = backgroundColor;
  }

  if (top !== undefined) {
    barStyle.top = top;
  }

  return (
    <Tabs
      options = {options}
      value = {value}
      onChange = {onChange}
      ariaLabel = {ariaLabel}
      style = {barStyle}
      tabStyle = {backgroundColor ? { backgroundColor } : {}}
    />
  );
};

export default NavTabs;
