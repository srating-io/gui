'use client';

import { Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { Style } from '@esmalley/ts-utils';

import Organization from '@/components/helpers/Organization';
import { useAppSelector } from '@/redux/hooks';
import { getMaxWidth } from '../Home/ContentsWrapper';
import FeatureCard from './FeatureCard';
import FeatureLink from './FeatureLink';
import { features } from './features';
import Heading from './Heading';
import { trackCta } from './track';

/** /features: every area of the site, one picture each. */
const Hub = () => {
  const theme = useTheme();
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);

  const sectionStyle: React.CSSProperties = { maxWidth: getMaxWidth(), margin: '0px auto', padding: '32px 12px 0px 12px', boxSizing: 'border-box' };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))',
    gap: 16,
    alignItems: 'stretch',
  };

  const getCard = (title: string, body: string) => (
    <Paper hover style = {{ padding: 16, height: '100%', boxSizing: 'border-box', borderRadius: 16 }}>
      <Heading level = {3}>{title}</Heading>
      <Typography type = 'body1' style = {{ color: theme.text.secondary }}>{body}</Typography>
    </Paper>
  );

  return (
    <main style = {{ paddingBottom: 40 }}>
      <header style = {{ ...sectionStyle, textAlign: 'center' }}>
        <Heading level = {1} style = {{ marginBottom: 14 }}>Know more about every game</Heading>
        <Typography type = 'body1' style = {{ fontSize: 19, lineHeight: 1.5, color: theme.text.secondary, maxWidth: 600, margin: '0px auto 22px auto' }}>
          Scores, rankings and projections for college basketball and football. Most of it is free, and there are no ads.
        </Typography>
        <div style = {{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          <FeatureLink href = {`/${Organization.getPath({ organizations, organization_id })}/ranking`} button primary onClick = {() => trackCta('hub', 'Start free')}>Start free</FeatureLink>
          <FeatureLink href = '/pricing' button>See pricing</FeatureLink>
        </div>
      </header>

      <section style = {sectionStyle}>
        <div className = {Style.getStyleClassName(gridStyle)}>
          {features.map((feature) => <FeatureCard key = {feature.slug} feature = {feature} art />)}
        </div>
      </section>

      <section style = {{ ...sectionStyle, paddingTop: 48 }}>
        <Heading level = {2} style = {{ textAlign: 'center', marginBottom: 16 }}>Take the data with you</Heading>
        <div className = {Style.getStyleClassName(gridStyle)}>
          <a href = 'https://docs.srating.io' target = '_blank' rel = 'noreferrer' style = {{ display: 'block', textDecoration: 'none' }}>
            {getCard('API', 'Build something of your own. From $25 a month.')}
          </a>
          <FeatureLink href = '/ai' style = {{ display: 'block' }}>
            {getCard('AI assistants', 'Ask Claude or ChatGPT about college sports, with our data. Free.')}
          </FeatureLink>
        </div>
      </section>
    </main>
  );
};

export default Hub;
