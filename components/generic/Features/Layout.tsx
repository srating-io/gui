'use client';

import Organization from '@/components/helpers/Organization';
import { useAppSelector } from '@/redux/hooks';
import { Paper, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';

import { getColumns, getMaxWidth } from '../Home/ContentsWrapper';
import FeatureLink from './FeatureLink';
import Heading from './Heading';
import { Feature, getCtaPath, getFeature, getFeaturePath } from './features';
import { featureIcons, getFeatureColor } from './icons';
import { trackCta } from './track';

export type Note = { title: string; body: string };

/** Every feature page, in the same order: the promise, the questions, how it works, then what is next to it. */
const Layout = (
  { feature, action, children, notes, post }:
  {
    feature: Feature;
    /** Sits above the main button, for a page with a better first step than a link. */
    action?: React.ReactNode;
    children: React.ReactNode;
    /** How the numbers are made and where they fall short. */
    notes: Note[];
    /** The blog post with the full method. */
    post?: { href: string; title: string };
  },
) => {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);

  const path = getCtaPath(feature, Organization.getPath({ organizations, organization_id }));
  const columns = getColumns(width);
  const Icon = featureIcons[feature.slug];
  const color = getFeatureColor(theme, feature.slug);

  const sectionStyle: React.CSSProperties = { width: '100%', maxWidth: getMaxWidth(), margin: '0px auto', padding: '32px 8px 0px 8px' };
  const grid: React.CSSProperties = { display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: 10 };

  const getCta = (primary: boolean) => (
    <FeatureLink href = {path} button primary = {primary} onClick = {() => trackCta(feature.slug, feature.cta.label)}>{feature.cta.label}</FeatureLink>
  );

  return (
    <div style = {{ paddingBottom: 24 }}>
      <main>
        <header style = {{ ...sectionStyle, padding: '24px 8px 0px 8px', textAlign: 'center' }}>
          <div style = {{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0px 0px 6px 0px' }}>
            <Icon style = {{ fontSize: 22, color, marginRight: 8 }} />
            <Typography type = 'overline' style = {{ color: theme.text.secondary, letterSpacing: 1 }}>{feature.eyebrow}</Typography>
          </div>
          <Heading level = {1} style = {{ maxWidth: 760, margin: '0px auto 10px auto' }}>{feature.headline}</Heading>
          <Typography type = 'body1' style = {{ color: theme.text.secondary, maxWidth: 640, margin: '0px auto 18px auto' }}>{feature.promise}</Typography>
          {action || ''}
          {getCta(!action)}
          <Typography type = 'body2' style = {{ color: theme.text.secondary, maxWidth: 560, margin: '12px auto 0px auto' }}>{feature.access}</Typography>
          <Typography type = 'caption' style = {{ display: 'block', color: theme.text.secondary, marginTop: 4 }}>{feature.sports}</Typography>
        </header>

        {children}

        <section style = {sectionStyle}>
          <Heading level = {2} style = {{ marginBottom: 12 }}>How it works, and what to know</Heading>
          <div style = {{ ...grid, gap: '16px 24px' }}>
            {notes.map((note) => (
              <div key = {note.title}>
                <Heading level = {3} style = {{ marginBottom: 4 }}>{note.title}</Heading>
                <Typography type = 'body2' style = {{ color: theme.text.secondary }}>{note.body}</Typography>
              </div>
            ))}
          </div>
          {post ? <div style = {{ marginTop: 14 }}><FeatureLink href = {post.href}>{`Read more: ${post.title}`}</FeatureLink></div> : ''}
        </section>

        <section style = {{ ...sectionStyle, textAlign: 'center' }}>
          <Heading level = {2} style = {{ marginBottom: 12 }}>See it for yourself</Heading>
          {getCta(true)}
        </section>
      </main>

      <nav aria-label = 'Related features' style = {sectionStyle}>
        <Heading level = {2} style = {{ marginBottom: 12 }}>Goes well with</Heading>
        <div style = {{ ...grid, alignItems: 'stretch' }}>
          {feature.related.map((slug) => {
            const related = getFeature(slug);

            return related ? <FeatureCard key = {slug} feature = {related} /> : null;
          })}
        </div>
        <div style = {{ marginTop: 14 }}><FeatureLink href = '/features'>See every feature</FeatureLink></div>
      </nav>
    </div>
  );
};

export const FeatureCard = ({ feature }: { feature: Feature }) => {
  const theme = useTheme();
  const Icon = featureIcons[feature.slug];

  return (
    <FeatureLink href = {getFeaturePath(feature.slug)} style = {{ display: 'block' }}>
      <Paper hover style = {{ padding: 14, height: '100%', boxSizing: 'border-box' }}>
        <div style = {{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
          <Icon style = {{ fontSize: 22, color: getFeatureColor(theme, feature.slug), marginRight: 8 }} />
          <Heading level = {3} style = {{ margin: 0 }}>{feature.name}</Heading>
        </div>
        <Typography type = 'body2' style = {{ color: theme.text.secondary }}>{feature.summary}</Typography>
        <Typography type = 'caption' style = {{ display: 'block', color: theme.text.secondary, marginTop: 8 }}>{feature.sports}</Typography>
      </Paper>
    </FeatureLink>
  );
};

export default Layout;
