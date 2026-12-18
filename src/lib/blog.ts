import { getCollection, type CollectionEntry } from 'astro:content';

export function postUrl(post: CollectionEntry<'blog'>) {
  return `/blog/${post.id}/`;
}

/** 文章日期：网页上显示成 2026.12.10（像素字），机器读的 datetime 用 2026-12-10 */
export function postDate(date: Date) {
  const iso = date.toISOString().slice(0, 10);
  return { iso, text: iso.replaceAll('-', '.') };
}

/**
 * 文章地址就是 /blog/<id>/，id 来自文件名（或手写的 slug）。
 * 有些写法会让"链接"和"实际生成的页面"对不上（# ? 会被当成网址的片段和参数、% 会被解码、
 * 空的一级目录、未规范化的组合字符），或者两篇文章挤到同一个地址：构建时直接报错，指出是哪个文件。
 */
function checkPostIds(posts: CollectionEntry<'blog'>[]) {
  const seen = new Map<string, string>();
  for (const post of posts) {
    const where = post.filePath ?? post.id;
    const { id } = post;
    if (id !== id.normalize('NFC') || /[#?%\\]/.test(id) || id.split('/').some((part) => part === '')) {
      throw new Error(`博客文章「${where}」的地址「${id}」不能用：文件名里不要有 # ? % \\ 这些符号，也不要只有符号。改个文件名再试。`);
    }
    const key = id.toLowerCase();
    const other = seen.get(key);
    if (other) throw new Error(`博客文章「${where}」和「${other}」的地址重复（/blog/${id}/），请改其中一篇的文件名。`);
    seen.set(key, where);
  }
}

export async function getPublishedPosts() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  checkPostIds(posts);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
