'use client';

import React from 'react';

import BackButton from '@/components/generic/BackButton';
import { headerBarHeight } from '@/components/generic/Header';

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

const ClientWrapper = ({ organization_id, children }: { organization_id: string; children: React.ReactNode }) => {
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
        <BackButton />
        <div style = {{ display: 'flex', alignItems: 'center', marginLeft: 'auto' }}>
          <SeasonPicker />
          <AdditionalOptions organization_id = {organization_id} />
        </div>
      </div>
      {children}
    </div>
  );
};

export default ClientWrapper;
