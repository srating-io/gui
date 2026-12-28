'use client';

import dynamic from 'next/dynamic';

import { Feature, FeatureSlug, getFeature } from '../features';

// one chunk per page, still rendered on the server
const pages: {[slug in FeatureSlug]: React.ComponentType<{ feature: Feature }>} = {
  staff: dynamic(() => import('./Staff')),
  rankings: dynamic(() => import('./Rankings')),
  projections: dynamic(() => import('./Projections')),
  compare: dynamic(() => import('./Compare')),
  teams: dynamic(() => import('./Teams')),
  games: dynamic(() => import('./Games')),
  bracket: dynamic(() => import('./Bracket')),
  fantasy: dynamic(() => import('./Fantasy')),
};

const Contents = ({ slug }: { slug: FeatureSlug }) => {
  const feature = getFeature(slug);

  if (!feature) {
    return null;
  }

  const Page = pages[slug];

  return <Page feature = {feature} />;
};

export default Contents;
