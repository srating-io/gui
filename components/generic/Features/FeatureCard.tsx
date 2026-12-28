'use client';

import { Paper, Typography, useTheme } from '@esmalley/react-material-ui';

import Art from './art';
import Stage from './art/Stage';
import FeatureLink from './FeatureLink';
import { Feature, getFeaturePath } from './features';
import Heading from './Heading';
import { featureIcons, getFeatureColor } from './icons';

/** A link to a feature's page. `art` puts its picture on top. */
const FeatureCard = ({ feature, art = false }: { feature: Feature; art?: boolean }) => {
  const theme = useTheme();
  const Icon = featureIcons[feature.slug];

  return (
    <FeatureLink href = {getFeaturePath(feature.slug)} style = {{ display: 'block' }}>
      <Paper hover style = {{ height: '100%', boxSizing: 'border-box', borderRadius: 16, overflow: 'hidden' }}>
        {/* the picture repeats what the words say, and its headings are not this page's */}
        {art ? <div aria-hidden = 'true'><Stage slug = {feature.slug} minHeight = {290} style = {{ borderRadius: 0 }}><Art slug = {feature.slug} index = {0} /></Stage></div> : ''}
        <div style = {{ padding: 16 }}>
          <div style = {{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
            <Icon style = {{ fontSize: 22, color: getFeatureColor(theme, feature.slug), marginRight: 8 }} />
            <Heading level = {3} style = {{ margin: 0 }}>{feature.name}</Heading>
          </div>
          <Typography type = 'body1' style = {{ color: theme.text.secondary }}>{feature.summary}</Typography>
        </div>
      </Paper>
    </FeatureLink>
  );
};

export default FeatureCard;
