import { Metadata } from 'next';

import Hub from '@/components/generic/Features/Hub';
import { getShareImage } from '@/components/generic/Features/features';
import Footer from '@/components/generic/Footer';

export const dynamic = 'force-dynamic';

const title = 'sRating | Features';
const description = 'Everything on srating.io: rankings, projections, live scores, a projected bracket and staff tools for college basketball and football. Mostly free, with no ads.';
const images = [getShareImage('hub')];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/features' },
  openGraph: { title: 'Everything you can do on sRating.io', description, images },
  twitter: {
    card: 'summary_large_image', title: 'Everything you can do on sRating.io', description, images,
  },
};

const Page = () => {
  return (
    <div>
      <Hub />
      <Footer />
    </div>
  );
};

export default Page;
