import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import Post from '@/components/generic/Blog/Post';

import { getPost, getSidebarPosts } from '@/lib/blog';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ id: string }>
};


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const post = getPost(id);

  if (!post) {
    return {};
  }

  return {
    title: `sRating | Blog | ${post.title}`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
    },
    twitter: {
      card: 'summary',
      title: post.title,
    },
  };
}

const Blog = async ({ params }: Props) => {
  const { id } = await params;
  const post = getPost(id);

  if (!post) {
    notFound();
  }

  const { posts: sidebarPosts } = getSidebarPosts(10);

  return (
    <div>
      <div style = {{ padding: 20 }}>
        <Post post = {post} sidebarPosts = {sidebarPosts} />
      </div>
    </div>
  );
};

export default Blog;
