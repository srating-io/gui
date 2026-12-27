'use client';

import { useNavigation } from '@/components/hooks/useNavigation';
import { Style } from '@esmalley/ts-utils';

const className = { color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } };

/** A real link, so a team can be opened in a new tab or reached by keyboard. Plain text without an href. */
const TeamLink = ({ href, title, children }: { href?: string; title: string; children: React.ReactNode; }) => {
  const navigation = useNavigation();

  if (!href) {
    return <span title = {title}>{children}</span>;
  }

  return (
    <a
      href = {href}
      title = {title}
      className = {Style.getStyleClassName(className)}
      onClick = {(e) => {
        // the browser's own ways of opening a link elsewhere
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
          return;
        }

        e.preventDefault();
        navigation.team(href);
      }}
    >
      {children}
    </a>
  );
};

export default TeamLink;
