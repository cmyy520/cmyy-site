import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { site } from '../data/site';
import { getPublishedPosts, postUrl } from '../lib/blog';

export const GET: APIRoute = async (context) => {
  if (!context.site) throw new Error('生成 RSS 需要在 astro.config.mjs 中设置 site');

  const posts = await getPublishedPosts();
  return rss({
    title: site.title,
    description: site.description,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary,
      link: postUrl(post),
    })),
  });
};
