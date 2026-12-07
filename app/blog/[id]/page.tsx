

import { Metadata, ResolvingMetadata } from 'next';

import Post from '@/components/generic/Blog/Post';

import { getAllPosts, getPost, getSidebarPosts } from '@/lib/blog';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ id: string }>
}


export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const parameters = await params;
  const blogData = await getData(parameters);
  const metadata = blogData.post;

  return {
    title: `sRating | Blog | ${metadata.title}`,
    description: metadata.excerpt,
    openGraph: {
      title: metadata.title,
      description: metadata.excerpt,
    },
    twitter: {
      card: 'summary',
      title: metadata.title,
    },
  };
}

const Blog = async ({ params }: Props) => {
  const parameters = await params;
  const { post, sidebarPosts } = await getData(parameters);

  return (
    <div>
      <div style = {{ padding: 20 }}>
        <Post post = {post} sidebarPosts = {sidebarPosts} />
      </div>
    </div>
  );
};

export async function generateStaticParams() {
  const paths = getAllPosts().map((post) => ({ params: { id: post.id } }));
  return [{
    paths,
    fallback: false,
  }];
}

async function getData(params) {
  const postData = getPost(params.id) || { id: params.id, title: 'Unknown', excerpt: '', content: '404' };
  const { posts: sidebarPosts } = getSidebarPosts(10);
  return {
    post: postData,
    sidebarPosts,
  };
}


export default Blog;
