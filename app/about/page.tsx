import { Metadata } from 'next';

import Contents from '@/components/generic/About/Contents';
import Footer from '@/components/generic/Footer';
import StructuredData from '@/components/generic/StructuredData';
import HelperStructuredData from '@/components/helpers/StructuredData';

export const dynamic = 'force-dynamic';

const title = 'sRating | About us';
const description = 'Who builds srating.io, what it covers and how its college basketball and football ratings and projections are made.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About sRating.io',
    description,
    images: ['/logo512.png'],
  },
  twitter: {
    card: 'summary',
    title: 'About sRating.io',
    description,
    images: ['/logo512.png'],
  },
};

const Page = () => {
  return (
    <div>
      <StructuredData data = {HelperStructuredData.graph([HelperStructuredData.organization()])} />
      <Contents />
      <Footer />
    </div>
  );
};

export default Page;
