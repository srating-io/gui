'use client';

import React from 'react';

import BackButton from '@/components/generic/BackButton';
import { headerBarHeight } from '@/components/generic/Header';

import Search from './Search';
import SeasonPicker from './SeasonPicker';
import AdditionalOptions from '../AdditionalOptions';
import { Style } from '@esmalley/ts-utils';
import { useTheme } from '@esmalley/react-material-ui';


const getBreakPoint = () => {
  return 450;
};

const getHeaderHeight = () => {
  return 120;
};

const getMarginTop = () => headerBarHeight;

export { getHeaderHeight, getMarginTop, getBreakPoint };

const ClientWrapper = (
  { organization_id, division_id, hasTeams, children }:
  { organization_id: string; division_id: string; hasTeams: boolean; children: React.ReactNode; },
) => {
  const theme = useTheme();

  const titleStyle: React.CSSProperties = {
    paddingTop: 5,
    height: getHeaderHeight(),
    position: 'fixed',
    left: 0,
    right: 0,
    top: getMarginTop(),
    backgroundColor: theme.background.main,
    zIndex: 1100,
  };

  return (
    <div className = {Style.getStyleClassName(titleStyle)}>
      <div style = {{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 40 }}>
        {/* equal ends keep the search centered when there is room */}
        <div style = {{ flex: '1 1 0' }}><BackButton /></div>
        <div style = {{ flex: '0 1 500px', minWidth: 0 }}>
          <Search organization_id = {organization_id} division_id = {division_id} autoFocus = {!hasTeams} />
        </div>
        <div style = {{ flex: '1 1 0', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
          <SeasonPicker />
          <AdditionalOptions organization_id = {organization_id} />
        </div>
      </div>
      {children}
    </div>
  );
};

export default ClientWrapper;
