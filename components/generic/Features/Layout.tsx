'use client';

import ExpandMoreIcon from '@esmalley/react-material-icons/ExpandMore';
import Division from '@/components/helpers/Division';
import Organization from '@/components/helpers/Organization';
import { useAppSelector } from '@/redux/hooks';
import { Typography, useTheme } from '@esmalley/react-material-ui';
import { Style } from '@esmalley/ts-utils';

import { getMaxWidth } from '../Home/ContentsWrapper';
import Art from './art';
import Stage, { getStageBackground } from './art/Stage';
import FeatureLink from './FeatureLink';
import { FeatureCta, FeatureSlug, getCtaPath, getFeature, getFeaturePath, getNextFeature } from './features';
import Heading from './Heading';
import { getFeatureColor } from './icons';
import TeamFinder from './TeamFinder';
import { trackCta } from './track';

/**
 * Every feature page: the promise, three reasons, a few questions, one button. Nothing on it works
 * except the links, on purpose. It is here to make someone want the tool, which is one click away.
 */
const Layout = ({ slug }: { slug: FeatureSlug }) => {
  const theme = useTheme();
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const division_id = useAppSelector((state) => state.organizationReducer.division_id);
  const feature = getFeature(slug);

  if (!feature) {
    return null;
  }

  const sport = Organization.getPath({ organizations, organization_id });
  const next = getNextFeature(slug);
  // these two start with the reader's own team, which sells the page better than any example
  const isStaff = slug === 'staff';
  const searches = isStaff || slug === 'teams';

  const sectionStyle: React.CSSProperties = { maxWidth: getMaxWidth(), margin: '0px auto', padding: '56px 12px 0px 12px', boxSizing: 'border-box' };

  // css rather than the measured width, which is zero on the server and would jump on load
  const rowStyle = {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: 20,
    alignItems: 'center',
    '@media (min-width: 800px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 56 },
  };

  // the picture swaps sides on every other row, but only where there are sides
  const flippedStyle = { '@media (min-width: 800px)': { order: 2 } };

  const getButton = (cta: FeatureCta, primary: boolean, style: React.CSSProperties = {}) => (
    <FeatureLink href = {getCtaPath(cta, sport)} button primary = {primary} style = {style} onClick = {() => trackCta(slug, cta.label)}>{cta.label}</FeatureLink>
  );

  return (
    <main style = {{ paddingBottom: 40 }}>
      <header style = {{ ...sectionStyle, paddingTop: 32 }}>
        <div className = {Style.getStyleClassName(rowStyle)}>
          <div>
            <Heading level = {1} style = {{ marginBottom: 14 }}>{feature.headline}</Heading>
            <Typography type = 'body1' style = {{ fontSize: 19, lineHeight: 1.5, color: theme.text.secondary, marginBottom: 22 }}>{feature.promise}</Typography>
            {searches ?
              <TeamFinder
                slug = {slug}
                organization_id = {isStaff ? Organization.getCBBID() : organization_id}
                division_id = {isStaff ? Division.getD1() : division_id}
                view = {isStaff ? 'staff' : null}
              /> :
              ''}
            <div style = {{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {getButton(feature.cta, !searches)}
              {feature.secondary ? getButton(feature.secondary, false) : ''}
            </div>
            <Typography type = 'body2' style = {{ color: theme.text.secondary, marginTop: 12 }}>{feature.price}</Typography>
          </div>
          <Stage slug = {slug} minHeight = {360}><Art slug = {slug} index = {0} /></Stage>
        </div>
      </header>

      {feature.points.map((point, i) => (
        <section key = {point.title} style = {sectionStyle}>
          <div className = {Style.getStyleClassName(rowStyle)}>
            <div className = {i % 2 ? '' : Style.getStyleClassName(flippedStyle)}>
              <Heading level = {2}>{point.title}</Heading>
              <Typography type = 'body1' style = {{ fontSize: 18, lineHeight: 1.5, color: theme.text.secondary }}>{point.body}</Typography>
            </div>
            <Stage slug = {slug}><Art slug = {slug} index = {i + 1} /></Stage>
          </div>
        </section>
      ))}

      <section style = {{ ...sectionStyle, maxWidth: 760 }}>
        <Heading level = {2} style = {{ textAlign: 'center', marginBottom: 16 }}>Questions</Heading>
        {feature.questions.map(({ question, answer }) => (
          <details key = {question} style = {{ borderBottom: `1px solid ${theme.mode === 'dark' ? theme.grey[800] : theme.grey[400]}` }}>
            <summary style = {{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '14px 0px', cursor: 'pointer', listStyle: 'none' }}>
              <Typography type = 'body1' style = {{ color: theme.text.primary, fontWeight: 600 }}>{question}</Typography>
              <ExpandMoreIcon style = {{ fontSize: 22, color: theme.text.secondary, flexShrink: 0 }} />
            </summary>
            <Typography type = 'body1' style = {{ color: theme.text.secondary, paddingBottom: 16 }}>{answer}</Typography>
          </details>
        ))}
        {feature.post ? <div style = {{ marginTop: 16, textAlign: 'center' }}><FeatureLink href = {feature.post.href}>{feature.post.title}</FeatureLink></div> : ''}
      </section>

      <section style = {sectionStyle}>
        <div style = {{ borderRadius: 16, padding: '40px 20px', textAlign: 'center', background: getStageBackground(getFeatureColor(theme, slug), theme.mode) }}>
          <Heading level = {2} style = {{ color: '#fff', marginBottom: 18 }}>{feature.headline}</Heading>
          {getButton(feature.cta, true, { backgroundColor: '#fff', borderColor: '#fff', color: '#111' })}
          <Typography type = 'body2' style = {{ color: '#fff', marginTop: 14 }}>{feature.price}</Typography>
          {isStaff ?
            <Typography type = 'body2' style = {{ color: '#fff', marginTop: 6 }}>
              Want something it does not do?{' '}
              <a href = 'mailto:contact@srating.io?subject=Staff%20tools' style = {{ color: '#fff' }}>Email us</a>.
            </Typography> :
            ''}
        </div>
      </section>

      <nav aria-label = 'Next feature' style = {{ ...sectionStyle, paddingTop: 28, textAlign: 'center' }}>
        <FeatureLink href = {getFeaturePath(next.slug)}>{`Next: ${next.name} →`}</FeatureLink>
      </nav>
    </main>
  );
};

export default Layout;
