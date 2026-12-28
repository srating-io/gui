'use client';

import { useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { setLoading } from '@/redux/features/loading-slice';
import { useAppDispatch } from '@/redux/hooks';
import { Typography, useTheme } from '@esmalley/react-material-ui';

/** Rendered height on a phone, where the link row wraps to two lines. Layouts that fill the viewport subtract it. */
export const footerHeight = 136;

type FooterLink = { text: string; href: string; internal?: boolean };

const links: FooterLink[] = [
  { text: 'Features', href: '/features', internal: true },
  { text: 'About us', href: '/about', internal: true },
  { text: 'Blog', href: '/blog', internal: true },
  { text: 'AI assistants', href: '/ai', internal: true },
  { text: 'Privacy', href: '/privacy', internal: true },
  { text: 'Terms', href: '/terms-and-conditions', internal: true },
  { text: 'Status', href: 'https://status.srating.io' },
  { text: 'Contact', href: 'mailto:contact@srating.io' },
];

const Footer = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathName = usePathname();
  const [, startTransition] = useTransition();

  const hash = process.env.COMMIT_HASH;
  const commitDate = process.env.COMMIT_DATE;

  const linkStyle: React.CSSProperties = { color: theme.link.primary, textDecoration: 'none' };

  const handleInternal = (e: React.SyntheticEvent, to: string) => {
    e.preventDefault();

    // the loading bar only clears on a route change, so a click on the current page must not raise it
    if (to === pathName) {
      return;
    }

    dispatch(setLoading(true));
    startTransition(() => {
      router.push(to);
    });
  };

  const getLink = (link: FooterLink) => {
    if (link.internal) {
      return <a key = {link.href} href = {link.href} onClick = {(e) => { handleInternal(e, link.href); }} style = {linkStyle}>{link.text}</a>;
    }

    const external = link.href.startsWith('http');

    return (
      <a key = {link.href} href = {link.href} style = {linkStyle} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {link.text}
      </a>
    );
  };

  return (
    <footer style = {{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '20px 16px 16px 16px', textAlign: 'center' }}>
      <Typography type = 'body2' style = {{ color: theme.text.secondary }}>SRATING LLC · 🚂 Boiler up! 🚂</Typography>
      <nav aria-label = 'Footer'>
        <Typography type = 'body2' style = {{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 16px' }}>
          {links.map(getLink)}
        </Typography>
      </nav>
      {hash ?
        <Typography type = 'caption' style = {{ color: theme.link.primary }}>
          <a href = 'https://github.com/srating-io/gui' target = '_blank' rel = 'noopener noreferrer' style = {{ color: 'inherit', textDecoration: 'none' }}>
            {commitDate} · {hash}
          </a>
        </Typography>
        : ''}
    </footer>
  );
};

export default Footer;
