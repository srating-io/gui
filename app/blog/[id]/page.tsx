import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import Post from '@/components/generic/Blog/Post';

import { getPost, getPostPageMetadata } from '@/lib/blog';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ id: string }>
};


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const post = getPost(id);

  return post ? getPostPageMetadata(post) : {};
}

const Blog = async ({ params }: Props) => {
  const { id } = await params;
  const post = getPost(id);

  if (!post) {
    notFound();
  }

  return (
    <div>
      <div style = {{ padding: 20 }}>
        <Post post = {post} />
      </div>
    </div>
  );
};

export default Blog;
