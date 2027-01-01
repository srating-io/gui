'use client';

import { RefObject, useEffect, useRef } from 'react';

import { getHeaderHeight, getMarginTop } from './Header/ClientWrapper';
import { CompareView, getTabs, resolveView } from './views';
import useSelection, { CompareSelection } from './useSelection';
import useCompareURL from './useCompareURL';
import { useAppSelector } from '@/redux/hooks';
import { useScrollContext } from '@/contexts/scrollContext';
import { Style } from '@esmalley/ts-utils';
import { Tab, useTheme } from '@esmalley/react-material-ui';

const getNavHeaderHeight = () => {
  return 48;
};

export { getNavHeaderHeight };

const NavBar = (
  { organization_id, view: serverView, initial }:
  { organization_id: string; view: CompareView; initial: CompareSelection; },
) => {
  const theme = useTheme();
  const updateURL = useCompareURL();
  const scrollRef = useScrollContext();

  const storeView = useAppSelector((state) => state.compareReducer.view);
  const storeSubview = useAppSelector((state) => state.compareReducer.subview);
  const seeded = useAppSelector((state) => Boolean(state.compareReducer.season));
  const { home_team_id, away_team_id } = useSelection(initial);
  const selectedRef = useRef<HTMLDivElement>(null);

  const view = seeded ? resolveView({ view: storeView, subview: storeSubview, organization_id }).view : serverView;

  // the last tab is off the side of a phone
  useEffect(() => {
    selectedRef.current?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }, [view]);

  const handleView = (e, value) => {
    if (value === view) {
      return;
    }

    if (scrollRef && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }

    updateURL({ view: value, subview: null });
  };

  if (!home_team_id || !away_team_id) {
    return null;
  }

  const backgroundColor = theme.header.main;

  // auto margins on an inner row center it, where justify-content would cut the first tab off on a phone
  const divStyle = Style.getStyleClassName({
    ...Style.getNavBar(),
    justifyContent: 'flex-start',
    backgroundColor,
    top: getMarginTop() + getHeaderHeight(),
  });

  return (
    <div className = {divStyle}>
      <div style = {{ display: 'flex', margin: '0px auto' }}>
        {getTabs(organization_id).map((tab) => (
          <Tab
            key = {tab.value}
            ref = {tab.value === view ? selectedRef as RefObject<HTMLDivElement> : null}
            value = {tab.value}
            selected = {tab.value === view}
            title = {tab.title}
            containerStyle = {{ backgroundColor }}
            onClick = {handleView}
          />
        ))}
      </div>
    </div>
  );
};

export default NavBar;
