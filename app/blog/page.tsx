import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import Post from '@/components/generic/Blog/Post';
import { getLastPost, getPostPageMetadata } from '@/lib/blog';

// /blog renders the latest post, so it takes that post's metadata and canonical rather than
// indexing as a duplicate of it
export async function generateMetadata(): Promise<Metadata> {
  const post = getLastPost();
  return post ? getPostPageMetadata(post) : { title: 'sRating | Blog' };
}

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
