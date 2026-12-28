'use client';

import { useWindowDimensions } from '@esmalley/react-material-ui';

import FeatureCard from '../../Features/FeatureCard';
import FeatureLink from '../../Features/FeatureLink';
import { features, FeatureSlug } from '../../Features/features';
import Heading from '../../Features/Heading';
import { getColumns, getMaxWidth } from '../ContentsWrapper';

const SLUGS: FeatureSlug[] = ['fantasy', 'bracket'];

/** Two areas the tour has no tab for, and the way to the full list. */
const More = () => {
  const { width } = useWindowDimensions();
  const cards = features.filter((feature) => SLUGS.includes(feature.slug)).sort((a, b) => SLUGS.indexOf(a.slug) - SLUGS.indexOf(b.slug));

  return (
    <section style = {{ width: '100%', maxWidth: getMaxWidth(), margin: '0px auto', padding: '28px 8px 0px 8px' }}>
      <Heading level = {2} style = {{ fontSize: 24, fontWeight: 400, marginBottom: 12 }}>There is more</Heading>
      <div style = {{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(getColumns(width), 2)}, minmax(0, 1fr))`, gap: 10, alignItems: 'stretch' }}>
        {cards.map((feature) => <FeatureCard key = {feature.slug} feature = {feature} />)}
      </div>
      <div style = {{ marginTop: 12 }}><FeatureLink href = '/features'>See every feature</FeatureLink></div>
    </section>
  );
};

export default More;
