'use client';

import ArrowUpwardIcon from '@esmalley/react-material-icons/ArrowUpward';
import { Typography } from '@esmalley/react-material-ui';

const Splash = () => {
  return (
    <div style = {{ textAlign: 'center' }}>
      <div><ArrowUpwardIcon style = {{ fontSize: 28 }} /></div>
      <div><Typography type='h5'>To use this tool, first add 2 teams above!</Typography></div>
    </div>
  );
};

export default Splash;
