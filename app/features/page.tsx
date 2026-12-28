import { Metadata } from 'next';

import Hub from '@/components/generic/Features/Hub';
import { getShareImage } from '@/components/generic/Features/features';
import Footer from '@/components/generic/Footer';

export const dynamic = 'force-dynamic';

const title = 'sRating | Features';
const description = 'Know more about every game. Live scores, rankings, projections, a projected bracket and tools for coaches, for college basketball and football. Mostly free, with no ads.';
const images = [getShareImage('hub')];

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/features' },
  openGraph: { title: 'Know more about every game', description, images },
  twitter: {
    card: 'summary_large_image', title: 'Know more about every game', description, images,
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
