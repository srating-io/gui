'use client';

import { useSyncExternalStore } from 'react';
import { useAppSelector } from '@/redux/hooks';
import { ThemeProvider } from '@esmalley/react-material-ui';

const subscribe = () => () => {};

/**
 * Wrap server content that streams in and is visible in the first html. It can arrive after a first
 * visit has switched modes, and React keeps the server's colors when they do not match, so start in
 * the server's mode and draw again in the real one.
 */
const StreamedTheme = ({ children }: { children: React.ReactNode }) => {
  const { mode, serverMode } = useAppSelector((state) => state.themeReducer);
  const isHydrating = useSyncExternalStore(subscribe, () => false, () => true);
  const current = isHydrating ? serverMode : mode;

  return <ThemeProvider key = {current} theme = {current}>{children}</ThemeProvider>;
};

export default StreamedTheme;
