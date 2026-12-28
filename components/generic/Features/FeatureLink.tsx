'use client';

import { useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { setLoading } from '@/redux/features/loading-slice';
import { useAppDispatch } from '@/redux/hooks';
import { Typography, useTheme } from '@esmalley/react-material-ui';

/**
 * An internal link that is a real anchor, so a crawler follows it and a middle click works, with the
 * plain click handled as a transition.
 */
const FeatureLink = (
  { href, children, button = false, primary = false, current = false, style = {}, onClick }:
  {
    href: string;
    children: React.ReactNode;
    /** Drawn as a button, filled when it is also the primary one. */
    button?: boolean;
    primary?: boolean;
    /** The page the reader is on. */
    current?: boolean;
    style?: React.CSSProperties;
    onClick?: () => void;
  },
) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathName = usePathname();
  const [, startTransition] = useTransition();

  const handleClick = (e: React.MouseEvent) => {
    if (onClick) {
      onClick();
    }

    // leave open in new tab to the browser
    if (e.metaKey || e.ctrlKey || e.shiftKey) {
      return;
    }

    e.preventDefault();

    // the loading bar only clears on a route change, so a link to the current page must not raise it
    if (href === pathName) {
      return;
    }

    dispatch(setLoading(true));
    startTransition(() => {
      router.push(href);
    });
  };

  const buttonStyle: React.CSSProperties = {
    display: 'inline-block',
    padding: '12px 26px',
    borderRadius: 8,
    border: `1px solid ${theme.info.dark}`,
    backgroundColor: primary ? theme.info.dark : 'transparent',
    color: primary ? '#fff' : theme.link.primary,
  };

  return (
    <a
      href = {href}
      aria-current = {current ? 'page' : undefined}
      onClick = {handleClick}
      style = {{ cursor: 'pointer', textDecoration: 'none', color: theme.link.primary, ...(button ? buttonStyle : {}), ...style }}
    >
      {typeof children === 'string' ? <Typography type = 'body1' style = {{ color: 'inherit' }}>{children}</Typography> : children}
    </a>
  );
};

export default FeatureLink;
