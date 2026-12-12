import { readdir, readFile, realpath, rmdir, unlink } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { unescape as decodeUrl } from 'node:querystring';
import { fileURLToPath } from 'node:url';

const media = 'images/blog';
const textFile = /\.(?:html?|xhtml|css|[cm]?js|xml|json|webmanifest|svg|rss|atom|txt)$/i;
const entities = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', sol: '/' };

// 只解码连续的 URL 编码片段，避免 CSS 的 100% 等内容干扰原文里的中文。
function decodeText(text) {
  return text
    .replace(/\\([/ ])/g, '$1')
    .replace(/\\u([\da-f]{4})/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&(?:#(x[\da-f]+|\d+)|(amp|quot|apos|lt|gt|sol));/gi, (raw, code, name) => {
      if (name) return entities[name.toLowerCase()];
      const value = Number(code.replace(/^x/i, '0x'));
      return value <= 0x10ffff ? String.fromCodePoint(value) : raw;
    })
    .replace(/(?:%[\da-f]{2})+/gi, decodeUrl);
}

/** 只读检查构建目录。路径来自磁盘，页面内容只用于比对，不能决定删除路径。 */
export async function scanBlogImages(dist) {
  const pages = [];
  const images = new Set();
  const directories = [];

  async function walk(folder) {
    for (const entry of await readdir(join(dist, folder), { withFileTypes: true })) {
      const path = folder ? `${folder}/${entry.name}` : entry.name;
      if (path === 'admin') continue;
      if (entry.isSymbolicLink()) throw new Error(`构建目录中有链接，停止检查：${path}`);
      if (entry.isDirectory()) {
        await walk(path);
        if (path === media || path.startsWith(media + '/')) directories.push(path);
      } else if (entry.isFile()) {
        if (path.startsWith(media + '/')) images.add(path.slice(media.length + 1));
        else if (textFile.test(path)) pages.push(path);
      }
    }
  }
  await walk('');

  const kept = [];
  for (const page of pages) {
    if (!images.size) break;
    const text = decodeText(await readFile(join(dist, page), 'utf8'));
    // 按实际文件名匹配，兼容空格、子目录和 srcset，避免把 x.webp.bak 当作 x.webp。
    for (const match of text.matchAll(/(?:^|[^\w-])images\/blog\//g)) {
      const start = match.index + match[0].length;
      for (const name of images) {
        if (!text.startsWith(name, start)) continue;
        const next = text[start + name.length];
        if (next && !/[\s"'\x60<>?#,)\]}]/.test(next)) continue;
        kept.push(name);
        images.delete(name);
        // 只追踪已公开的 SVG 等文本资源，避免草稿文件互相引用导致发布。
        if (textFile.test(name)) pages.push(`${media}/${name}`);
      }
    }
  }
  return { kept, unpublished: [...images], directories };
}

export async function pruneBlogImages(dist) {
  const expected = fileURLToPath(new URL('../dist/', import.meta.url));
  if (relative(expected, dist) || relative(expected, await realpath(dist))) {
    throw new Error('草稿图片检查只允许清理本站的 dist 目录');
  }
  const result = await scanBlogImages(dist);
  for (const name of result.unpublished) {
    await unlink(join(dist, media, name));
  }
  // walk 按子目录在前的顺序记录，只移除空目录，不递归删除。
  for (const path of result.directories) {
    const folder = join(dist, path);
    if (!(await readdir(folder)).length) await rmdir(folder);
  }
  return result;
}
