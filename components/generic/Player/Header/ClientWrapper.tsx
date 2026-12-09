'use client';

import BackButton from '@/components/generic/BackButton';
import EntityOptions from '@/components/generic/EntityOptions';
import { TechnicalDetail } from '@/components/generic/TechnicalDetails';
import { useTheme, useWindowDimensions } from '@esmalley/react-material-ui';


const getBreakPoint = () => {
  return 450;
};

const getHeaderHeight = () => {
  // const { width } = useWindowDimensions();

  // if (width <= breakPoint) {
  //   return 110;
  // }

  return 105;
};

const getMarginTop = () => {
  const { width } = useWindowDimensions();

  let margin = 64;

  if (width < 600) {
    margin = 56;
  }

  return margin;
};

export { getBreakPoint, getHeaderHeight, getMarginTop };

const ClientWrapper = ({ children, details }: { children: React.ReactNode; details: TechnicalDetail[]; }) => {
  const theme = useTheme();

  const titleStyle: React.CSSProperties = {
    paddingTop: 5,
    height: getHeaderHeight(),
    position: 'sticky',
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
          <div style = {{ display: 'flex', justifyContent: 'end', position: 'relative', alignItems: 'baseline' }}>
            <EntityOptions details = {details} />
          </div>
        </div>
      </div>
    </>
  );
};

export default ClientWrapper;
