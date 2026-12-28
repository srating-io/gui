'use client';

import { Typography, useTheme } from '@esmalley/react-material-ui';

const SIZES: {[level in 1 | 2 | 3]: React.CSSProperties} = {
  1: { fontSize: 'clamp(34px, 5vw, 52px)', fontWeight: 700, lineHeight: 1.1 },
  2: { fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 700, lineHeight: 1.2 },
  3: { fontSize: 18, fontWeight: 500, lineHeight: 1.4 },
};

/** A heading whose tag says where it sits on the page, at the size a landing page wants for it. */
const Heading = (
  { level, children, style = {} }:
  { level: 1 | 2 | 3; children: React.ReactNode; style?: React.CSSProperties },
) => {
  const theme = useTheme();

  return (
    <Typography type = {`h${level}`} style = {{ color: theme.text.primary, letterSpacing: 0, margin: '0px 0px 8px 0px', ...SIZES[level], ...style }}>{children}</Typography>
  );
};

export default Heading;
