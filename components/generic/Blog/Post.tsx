
'use server';

import { compiler } from 'markdown-to-jsx';

import Header from './Header';
import Layout from './Layout';
import PostNav from './PostNav';
import { getAdjacentPosts } from '@/lib/blog';
import type { BlogPost, BlogPostMeta } from '@/lib/blog';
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
  },
  wrapper: null,
};

const Post = async ({ post, sidebarPosts }: { post: BlogPost; sidebarPosts: BlogPostMeta[] }) => {
  const { content, ...meta } = post;
  const markdown = compiler(content, options);

  return (
    <Layout sidebarPosts = {sidebarPosts} activeId = {post.id}>
      <article>
        <Header post = {meta} />
        {markdown}
        <PostNav {...getAdjacentPosts(post.id)} />
      </article>
    </Layout>
  );
};

export default Post;
