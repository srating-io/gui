'use client';

import { Typography, useTheme } from '@esmalley/react-material-ui';

const Unavailable = ({ title, message }: { title: string; message: string; }) => {
  const theme = useTheme();

  return (
    <div style = {{ padding: 40, textAlign: 'center' }}>
      <Typography type = 'h6'>{title}</Typography>
      <Typography type = 'body1' style = {{ color: theme.text.secondary }}>{message}</Typography>
    </div>
  );
};

export default Unavailable;
