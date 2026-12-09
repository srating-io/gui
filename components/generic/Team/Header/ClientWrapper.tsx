'use client';

import React from 'react';
import AdditionalOptions from '@/components/generic/Team/Header/AdditionalOptions';
import BackButton from '@/components/generic/BackButton';
import { TechnicalDetail } from '@/components/generic/TechnicalDetails';
import { useTheme, useWindowDimensions } from '@esmalley/react-material-ui';


// const breakPoint = 450;

const getHeaderHeight = () => {
  // const { width } = useWindowDimensions();

  // if (width <= breakPoint) {
  //   return 110;
  // }

  return 75;
};

const getMarginTop = () => {
  const { width } = useWindowDimensions();

  let margin = 64;

  if (width < 600) {
    margin = 56;
  }

  return margin;
};

export { getHeaderHeight, getMarginTop };

const ClientWrapper = ({ children, details }: { children: React.ReactNode; details: TechnicalDetail[]; }) => {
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
    <>
      <div style = {titleStyle}>
        <div style = {{ display: 'flex', justifyContent: 'space-between' }}>
          <div style = {{ display: 'flex', alignItems: 'baseline' }}>
            <BackButton />
          </div>
          {children}
          <div style = {{
            display: 'flex', justifyContent: 'end', position: 'relative', alignItems: 'baseline',
          }}>
            <AdditionalOptions details = {details} />
          </div>
        </div>
      </div>
    </>
  );
};

export default ClientWrapper;
