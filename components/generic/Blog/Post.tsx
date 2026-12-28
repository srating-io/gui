
'use server';

import { compiler } from 'markdown-to-jsx';

import Header from './Header';
import Layout from './Layout';
import PostImage from './PostImage';
import PostNav from './PostNav';
import StructuredData from '@/components/generic/StructuredData';
import HelperStructuredData from '@/components/helpers/StructuredData';
import { getAdjacentPosts, getSidebarPosts } from '@/lib/blog';
import type { BlogPost } from '@/lib/blog';
import { Typography } from '@esmalley/react-material-ui';

const options = {
  overrides: {
    h1: {
      component: Typography,
      props: {
        type: 'h4',
        style: {
          marginBottom: 10,
        },
      },
    },
    h2: {
      component: Typography,
      props: {
        type: 'h6',
        style: {
          marginBottom: 10,
        },
      },
    },
    h3: {
      component: Typography,
      props: {
        type: 'subtitle1',
        style: {
          marginBottom: 10,
        },
      },
    },
    h4: {
      component: Typography,
      props: {
        type: 'caption',
        style: {
          marginBottom: 10,
        },
      },
    },
    p: {
      component: Typography,
      props: {
        type: 'p',
        style: {
          marginBottom: 10,
        },
      },
    },
    a: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      component: 'a' as any,
      props: {
        target: '_blank',
        style: { color: '#90caf9' },
      },
    },
    img: { component: PostImage },
  },
  wrapper: null,
};

const Post = async ({ post }: { post: BlogPost }) => {
  const { content, ...meta } = post;
  const markdown = compiler(content, options);
  const sidebar = getSidebarPosts();

  return (
    <Layout sidebarPosts = {sidebar.posts} total = {sidebar.total} activeId = {post.id}>
      <StructuredData
        data = {HelperStructuredData.graph([
          HelperStructuredData.blogPosting({ ...meta, path: `/blog/${post.id}` }),
          HelperStructuredData.breadcrumbs([
            { name: 'Blog', path: '/blog/all' },
            { name: post.title, path: `/blog/${post.id}` },
          ]),
        ])}
      />
      <article>
        <Header post = {meta} />
        {markdown}
        <PostNav {...getAdjacentPosts(post.id)} />
      </article>
    </Layout>
  );
};

export default Post;
