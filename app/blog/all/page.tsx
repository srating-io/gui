import { Metadata } from 'next';

import Layout from '@/components/generic/Blog/Layout';
import PostList from '@/components/generic/Blog/PostList';
import { BLOG_FEED_ALTERNATE, getPostMetas, getSidebarPosts } from '@/lib/blog';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'sRating | Blog | All posts',
  description: 'Every srating.io blog post: college sports statistics, ratings and site updates.',
  alternates: {
    canonical: '/blog/all',
    types: BLOG_FEED_ALTERNATE,
  },
};

const AllPosts = async () => {
  const sidebar = getSidebarPosts();

  return (
    <div style = {{ padding: 20 }}>
      <Layout sidebarPosts = {sidebar.posts} total = {sidebar.total}>
        <PostList posts = {getPostMetas()} />
      </Layout>
    </div>
  );
};

export default AllPosts;
