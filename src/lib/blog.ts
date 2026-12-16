import { getCollection, type CollectionEntry } from 'astro:content';

export function postUrl(post: CollectionEntry<'blog'>) {
  return `/blog/${post.id}/`;
}

export async function getPublishedPosts() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
