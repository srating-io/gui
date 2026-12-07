import { getPostMetas } from '@/lib/blog';
import { getAbsoluteUrl } from '@/components/helpers/Site';

export const dynamic = 'force-dynamic';

const escapeXml = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  '\'': '&apos;',
}[char] as string));

export async function GET() {
  const posts = getPostMetas();

  const items = posts.map((post) => {
    const url = getAbsoluteUrl(`/blog/${post.id}`);

    return [
      '    <item>',
      `      <title>${escapeXml(post.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      `      <pubDate>${new Date(post.date).toUTCString()}</pubDate>`,
      `      <description>${escapeXml(post.excerpt)}</description>`,
      '    </item>',
    ].join('\n');
  }).join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>srating.io blog</title>',
    `    <link>${getAbsoluteUrl('/blog/all')}</link>`,
    `    <atom:link href="${getAbsoluteUrl('/blog/rss.xml')}" rel="self" type="application/rss+xml" />`,
    '    <description>College sports statistics, ratings and srating.io updates.</description>',
    '    <language>en-us</language>',
    ...(posts.length ? [`    <lastBuildDate>${new Date(posts[0].date).toUTCString()}</lastBuildDate>`] : []),
    items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
