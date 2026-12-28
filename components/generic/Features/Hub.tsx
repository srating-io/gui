'use client';

import DataObjectIcon from '@esmalley/react-material-icons/DataObject';
import SmartToyIcon from '@esmalley/react-material-icons/SmartToy';
import { Paper, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';

import { getColumns, getMaxWidth } from '../Home/ContentsWrapper';
import FeatureLink from './FeatureLink';
import { features } from './features';
import Heading from './Heading';
import { FeatureCard } from './Layout';

/** /features: every area of the site on one page, for people and for crawlers. */
const Hub = () => {
  const theme = useTheme();
  const { width } = useWindowDimensions();

  const sectionStyle: React.CSSProperties = { width: '100%', maxWidth: getMaxWidth(), margin: '0px auto', padding: '32px 8px 0px 8px' };
  const grid: React.CSSProperties = { display: 'grid', gridTemplateColumns: `repeat(${getColumns(width)}, minmax(0, 1fr))`, gap: 10, alignItems: 'stretch' };

  const getCard = (icon: React.JSX.Element, title: string, body: string) => (
    <Paper hover style = {{ padding: 14, height: '100%', boxSizing: 'border-box' }}>
      <div style = {{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
        <span style = {{ display: 'flex', marginRight: 8 }}>{icon}</span>
        <Heading level = {3} style = {{ margin: 0 }}>{title}</Heading>
      </div>
      <Typography type = 'body2' style = {{ color: theme.text.secondary }}>{body}</Typography>
    </Paper>
  );

  return (
    <main style = {{ paddingBottom: 24 }}>
      <header style = {{ ...sectionStyle, padding: '24px 8px 0px 8px', textAlign: 'center' }}>
        <Heading level = {1}>Everything you can do on srating.io</Heading>
        <Typography type = 'body1' style = {{ color: theme.text.secondary, maxWidth: 640, margin: '0px auto' }}>
          Rankings, projections and tools for college basketball and football. Most of it is free, there are no ads, and we show how the numbers are made.
        </Typography>
      </header>

      <section style = {sectionStyle}>
        <div style = {grid}>
          {features.map((feature) => <FeatureCard key = {feature.slug} feature = {feature} />)}
        </div>
      </section>

      <section style = {sectionStyle}>
        <Heading level = {2} style = {{ marginBottom: 12 }}>Use the data somewhere else</Heading>
        <div style = {grid}>
          <a href = 'https://docs.srating.io' target = '_blank' rel = 'noreferrer' style = {{ display: 'block', textDecoration: 'none' }}>
            {getCard(
              <DataObjectIcon style = {{ fontSize: 22, color: theme.warning.main }} />,
              'API',
              'The same games, teams, players, stats and projections for your own code. Plans start at $25 a month, with a free trial that needs no card.',
            )}
          </a>
          <FeatureLink href = '/ai' style = {{ display: 'block' }}>
            {getCard(
              <SmartToyIcon style = {{ fontSize: 22, color: theme.primary.main }} />,
              'AI assistants',
              'Ask Claude, ChatGPT, Codex or Cursor about college sports and get answers from our data. Free, with no account.',
            )}
          </FeatureLink>
        </div>
      </section>

      <section style = {{ ...sectionStyle, textAlign: 'center' }}>
        <FeatureLink href = '/pricing' button>See pricing</FeatureLink>
      </section>
    </main>
  );
};

export default Hub;
