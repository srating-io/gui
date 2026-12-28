import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getFeature, getFeaturePath, getShareImage } from '@/components/generic/Features/features';
import FeatureLayout from '@/components/generic/Features/Layout';
import Footer from '@/components/generic/Footer';
import StructuredData from '@/components/generic/StructuredData';
import HelperStructuredData from '@/components/helpers/StructuredData';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ feature: string }>;
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const feature = getFeature((await params).feature);

  if (!feature) {
    return {};
  }

  const { title, description } = feature.meta;
  const images = [getShareImage(feature.slug)];

  return {
    title,
    description,
    alternates: { canonical: getFeaturePath(feature.slug) },
    openGraph: { title: feature.headline, description, images },
    twitter: {
      card: 'summary_large_image', title: feature.headline, description, images,
    },
  };
};

const Page = async ({ params }: Props) => {
  const feature = getFeature((await params).feature);

  if (!feature) {
    return notFound();
  }

  const breadcrumbs = HelperStructuredData.breadcrumbs([
    { name: 'Home', path: '/' },
    { name: 'Features', path: '/features' },
    { name: feature.name, path: getFeaturePath(feature.slug) },
  ]);

  return (
    <div>
      <StructuredData data = {HelperStructuredData.graph([breadcrumbs])} />
      <FeatureLayout slug = {feature.slug} />
      <Footer />
    </div>
  );
};

export default Page;
