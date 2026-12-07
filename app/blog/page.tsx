
import { Metadata } from 'next';
import { notFound } from 'next/navigation';


import Post from '@/components/generic/Blog/Post';
import { getLastPost } from '@/lib/blog';

export const metadata: Metadata = {
  title: 'sRating | Blog',
  description: 'Information about college basketball statistics and analysis',
  openGraph: {
    title: 'sRating.io Blog',
    description: 'Information about college basketball statistics and analysis',
  },
  twitter: {
    card: 'summary',
    title: 'Information about college basketball statistics and analysis',
  },
};

const Blog = async () => {
  const mainPost = getLastPost();

  if (!mainPost) {
    notFound();
  }


  return (
    <div>
      <div style = {{ padding: 20 }}>
        <Post post = {mainPost} />
      </div>
    </div>
  );
};

export default Blog;


