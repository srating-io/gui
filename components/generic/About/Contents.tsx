'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';

import LaunchIcon from '@esmalley/react-material-icons/Launch';

import { setLoading } from '@/redux/features/loading-slice';
import { useAppDispatch } from '@/redux/hooks';
import { Paper, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';

import { getColumns, getMaxWidth } from '../Home/ContentsWrapper';

type Item = { title: string; body: string; href: string; text: string; internal?: boolean };


const background = [
  'I\'m Evan Smalley, a software engineer with more than ten years of experience building full-stack web applications. I studied at Purdue University, graduating in 2015. Boiler up!',
  'Most of my career has been at myhelo.com, a healthcare technology company, where I worked from 2015 to 2025. I built a patient payment portal, telehealth, kiosks/tablet patient check in, and an algorithm that estimates what a patient will owe for an upcoming appointment or surgery.',
  'Outside of work I like building things from the ground up. sRating started as a way to put that to use on college sports.',
];

const methods: Item[] = [
  { title: 'Elo ratings', body: 'Every team carries an elo rating that moves after each game, weighted by who they played and where.', href: '/blog/revised-elo-calculation', text: 'How elo is calculated', internal: true },
  { title: 'Projections', body: 'Win probability and projected scores come from models trained on years of past games, and their accuracy is reviewed in the open.', href: '/cbb/projections?view=stats', text: 'A season of accuracy', internal: true },
  { title: 'Travel', body: 'Each game shows where it is played and how far each team traveled to get there.', href: '/blog/game-travel', text: 'How travel is measured', internal: true },
  // { title: 'Stat definitions', body: 'Every stat on the site, what it means and how it is derived, in one place.', href: '/dictionary', text: 'Open the dictionary', internal: true },
];

const packagesIntro = 'Rather than lean on third party frameworks for everything, the site is built on packages I wrote and publish on npm, free for anyone to use.';

const packages: Item[] = [
  { title: 'react-material-ui', body: 'A React component library that follows Material Design: buttons, tables, inputs, modals and more. Every screen on sRating is built from it.', href: 'https://ux.srating.io', text: 'Docs and examples' },
  { title: 'ts-utils', body: 'A modular set of TypeScript utilities for the front end and back end: color, dates, CSS-in-JS styling, sorting, CSV and events.', href: 'https://www.npmjs.com/package/@esmalley/ts-utils', text: '@esmalley/ts-utils' },
  { title: 'react-material-icons', body: 'Material Design svg icons as React components, imported one at a time so a page only ships the icons it uses.', href: 'https://www.npmjs.com/package/@esmalley/react-material-icons', text: '@esmalley/react-material-icons' },
  { title: 'Source code', body: 'The sRating website itself is open source.', href: 'https://github.com/srating-io/gui', text: 'github.com/srating-io' },
];

const data: Item[] = [
  { title: 'Public API', body: 'The same data the site uses, available with your own key.', href: 'https://docs.srating.io', text: 'docs.srating.io' },
  { title: 'AI assistants', body: 'A free MCP server, so Claude, ChatGPT or Codex can answer from sRating data.', href: '/ai', text: 'Connect an assistant', internal: true },
];

/**
 * The /about page: what srating.io covers, how the numbers are made and who is behind it.
 *
 * Renders without the API, so a crawler always gets it whole.
 */
const Contents = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [, startTransition] = useTransition();

  const columns = getColumns(width);

  const sectionStyle: React.CSSProperties = { width: '100%', maxWidth: getMaxWidth(), margin: '0px auto', padding: '28px 8px 8px 8px' };
  const linkStyle: React.CSSProperties = { color: theme.link.primary, textDecoration: 'none', cursor: 'pointer' };
  const bodyStyle: React.CSSProperties = { color: theme.text.secondary, margin: '0px 0px 12px 0px' };
  const gridStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: `repeat(${Math.min(columns, 2)}, minmax(0, 1fr))`, gap: 12 };

  const handleInternal = (e: React.SyntheticEvent, to: string) => {
    e.preventDefault();
    dispatch(setLoading(true));

    startTransition(() => {
      router.push(to);
    });
  };

  const getLink = ({ href, text, internal }: { href: string; text: string; internal?: boolean }) => {
    if (internal) {
      return (
        <a href = {href} onClick = {(e) => { handleInternal(e, href); }} style = {linkStyle}>
          <Typography type = 'body2' style = {{ color: 'inherit' }}>{text}</Typography>
        </a>
      );
    }

    return (
      <a href = {href} target = '_blank' rel = 'noreferrer' style = {{ ...linkStyle, display: 'inline-flex', alignItems: 'center' }}>
        <Typography type = 'body2' style = {{ color: 'inherit' }}>{text}</Typography>
        <LaunchIcon style = {{ fontSize: 16, marginLeft: 4 }} />
      </a>
    );
  };

  const getHeading = (title: string) => (
    <Typography type = 'h5' style = {{ color: theme.text.primary, margin: '0px 0px 6px 0px' }}>{title}</Typography>
  );

  const getParagraph = (text: string) => (
    <Typography key = {text} type = 'body1' style = {bodyStyle}>{text}</Typography>
  );

  const getCards = (items: Item[]) => (
    <div style = {gridStyle}>
      {items.map((item) => (
        <Paper key = {item.title} style = {{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Typography type = 'subtitle1' style = {{ color: theme.text.primary }}>{item.title}</Typography>
          <Typography type = 'body2' style = {{ color: theme.text.secondary, flexGrow: 1 }}>{item.body}</Typography>
          {getLink(item)}
        </Paper>
      ))}
    </div>
  );

  return (
    <main>
      <header style = {{ ...sectionStyle, padding: '24px 8px 8px 8px', textAlign: 'center' }}>
        <Typography type = 'h4' style = {{ color: theme.text.primary, margin: '0px 0px 8px 0px' }}>About sRating</Typography>
      </header>

      <section style = {sectionStyle}>
        {background.map(getParagraph)}
      </section>

      <section style = {sectionStyle}>
        {getHeading('Built from the ground up')}
        {getParagraph(packagesIntro)}
        {getCards(packages)}
      </section>

      <section style = {sectionStyle}>
        {getHeading('How the numbers are made')}
        {getCards(methods)}
      </section>

      <section style = {sectionStyle}>
        {getHeading('Use the data')}
        {getCards(data)}
      </section>

      <section style = {{ ...sectionStyle, padding: '28px 8px 28px 8px' }}>
        {getHeading('Get in touch')}
        <Typography type = 'body1' style = {bodyStyle}>
          Found a wrong number, have an idea, or want to work together?
          Write to <a href = 'mailto:contact@srating.io' style = {linkStyle}>contact@srating.io</a>.
          If something looks down, check <a href = 'https://status.srating.io' target = '_blank' rel = 'noreferrer' style = {linkStyle}>status.srating.io</a>.
        </Typography>
      </section>
    </main>
  );
};

export default Contents;
