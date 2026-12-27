'use client';

import PublicIcon from '@esmalley/react-material-icons/Public';
import { Typography, useTheme } from '@esmalley/react-material-ui';

const RegionTitle = ({ title, align = 'left' }: { title: string; align?: string; }) => {
  const color = useTheme().text.secondary;

  return (
    <div style = {{ display: 'flex', alignItems: 'center', justifyContent: align }}>
      <PublicIcon style = {{ marginRight: 5, color, fontSize: 24 }} />
      <Typography type = 'h6' style = {{ color }}>{title}</Typography>
    </div>
  );
};

export default RegionTitle;
