'use client';

import { useTheme } from '@esmalley/react-material-ui';

import type { FeatureSlug } from '../features';
import { getFeatureColor } from '../icons';

/** The feature's color, darkened until white text reads on it. Dark mode starts from a paler color, so it needs more. */
export const getStageBackground = (color: string, mode: string): string => (
  `linear-gradient(135deg, color-mix(in srgb, ${color} ${mode === 'dark' ? 45 : 65}%, black), color-mix(in srgb, ${color} ${mode === 'dark' ? 20 : 30}%, black))`
);

/** The colored backdrop every picture sits on. */
const Stage = (
  { slug, children, minHeight = 300, style = {} }:
  { slug: FeatureSlug; children: React.ReactNode; minHeight?: number; style?: React.CSSProperties },
) => {
  const theme = useTheme();

  return (
    <div
      style = {{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight,
        boxSizing: 'border-box',
        padding: 20,
        borderRadius: 16,
        background: getStageBackground(getFeatureColor(theme, slug), theme.mode),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export default Stage;
