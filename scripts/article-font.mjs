// 文章页正文宋体（思源宋体 Noto Serif SC 400，OFL 授权）：正式构建时只裁出页面上实际用到的字。
//
// 以前文章页直接引入 @fontsource 的整套分片，按 unicode-range 命中一个字就下载整个分片，关于页约 554KB。
// 现在：构建完成后读取 dist 里所有引用了 /fonts/article-serif.css 的页面，收集正文里的字，
// 从同一套字体文件里裁出子集，写入 dist/fonts/，生成带内容哈希的 article-serif-xxxxxxxx.css，
// 并把这些页面里的引用改成新文件名（内容变了文件名就变，浏览器和 CDN 不会拿到旧版本）。
// 后台新写的文章不用手动处理，下次构建会自动包含新出现的字。
//
// 本地开发（npm run dev）时不裁剪：/fonts/article-serif.css 直接指向 @fontsource 的整套分片，字形和正式版一样。
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { create as openFont } from 'fontkitten';
import { Parser } from 'htmlparser2';
import subsetFont from 'subset-font';

export const ARTICLE_FONT_CSS = '/fonts/article-serif.css';
const FAMILY = 'Noto Serif SC';
const PKG = new URL('../node_modules/@fontsource/noto-serif-sc/', import.meta.url);
const FILES = new URL('files/', PKG);

// 优先用的两个整文件：拉丁字母一个，常用简体中文一个（约 7900 字）。
// 两者都没有的字（例如 ▽）再到整套分片里找。
const PRIMARY = [
  { key: 'latin', file: 'noto-serif-sc-latin-400-normal.woff2' },
  { key: 'sc', file: 'noto-serif-sc-chinese-simplified-400-normal.woff2' },
];

const HIDDEN_TAGS = new Set(['script', 'style', 'template', 'noscript']);

/**
 * 找出页面里真正引用文章字体的 <link> 标签位置（用解析器找，不会误认正文、脚本字符串或 data-href 里的同名文字）。
 * 返回 [{ start, end }]，end 指向标签最后的「>」。
 */
export function findFontLinks(html) {
  const links = [];
  let hidden = 0;
  const parser = new Parser({
    onopentag(name, attribs) {
      if (HIDDEN_TAGS.has(name)) hidden++;
      else if (!hidden && name === 'link' && attribs.href === ARTICLE_FONT_CSS) {
        links.push({ start: parser.startIndex, end: parser.endIndex });
      }
    },
    onclosetag(name) {
      if (HIDDEN_TAGS.has(name) && hidden > 0) hidden--;
    },
  });
  parser.write(html);
  parser.end();
  return links;
}

/** 把这些 <link> 的 href 换成带哈希的文件名 */
export function rewriteFontLinks(html, links, href) {
  let out = html;
  for (const { start, end } of [...links].reverse()) {
    const tag = out.slice(start, end + 1).replace(
      /(\shref\s*=\s*)(["']?)\/fonts\/article-serif\.css\2/,
      (_, attr, quote) => `${attr}${quote}${href}${quote}`,
    );
    out = out.slice(0, start) + tag + out.slice(end + 1);
  }
  return out;
}

/** 用 HTML 解析器取出会显示出来的文字（实体由解析器解码；脚本、样式、注释不算） */
export function visibleText(html) {
  let text = '';
  let hidden = 0;
  const parser = new Parser(
    {
      onopentag(name) {
        if (HIDDEN_TAGS.has(name)) hidden++;
      },
      onclosetag(name) {
        if (HIDDEN_TAGS.has(name) && hidden > 0) hidden--;
      },
      ontext(data) {
        if (!hidden) text += data;
      },
    },
    { decodeEntities: true },
  );
  parser.write(html);
  parser.end();
  return text;
}

/** 解析 @fontsource 的 400.css：每个分片文件和它的 unicode-range（按声明顺序） */
async function readShards() {
  const css = await readFile(new URL('400.css', PKG), 'utf8');
  const shards = [];
  for (const block of css.split('@font-face').slice(1)) {
    const file = block.match(/url\(\.\/files\/([^)]+\.woff2)\)/)?.[1];
    const range = block.match(/unicode-range:\s*([^;]+);/)?.[1];
    if (!file || !range) continue;
    const ranges = range.split(',').map((part) => {
      const [a, b = a] = part.trim().replace(/^U\+/i, '').split('-');
      return [parseInt(a, 16), parseInt(b, 16)];
    });
    shards.push({ file, ranges });
  }
  return shards;
}

/** 把一组码位写成紧凑的 unicode-range */
function toUnicodeRange(codePoints) {
  const sorted = [...codePoints].sort((a, b) => a - b);
  const parts = [];
  for (let i = 0; i < sorted.length; i++) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    const hex = (n) => n.toString(16).toUpperCase();
    parts.push(i === j ? `U+${hex(sorted[i])}` : `U+${hex(sorted[i])}-${hex(sorted[j])}`);
    i = j;
  }
  return parts.join(',');
}

const shortHash = (data) => createHash('sha256').update(data).digest('hex').slice(0, 8);

async function listHtml(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    out.push(`${entry.parentPath ?? entry.path}/${entry.name}`.replace(/\\/g, '/'));
  }
  return out;
}

/**
 * 给每个码位挑字体文件：先看两个主文件，再按浏览器的规则在分片里找——
 * 后声明的分片优先，而且只有 unicode-range 包含它、文件里也真有这个字形时才算。
 * 返回 Map<文件名, { key, buf, cps }> 和字体里没有的字。
 */
export async function groupCodePoints(codePoints) {
  const fonts = new Map();
  const load = async (file) => {
    if (!fonts.has(file)) {
      const buf = await readFile(new URL(file, FILES));
      fonts.set(file, { buf, has: new Set(openFont(buf).characterSet) });
    }
    return fonts.get(file);
  };

  const shards = await readShards();
  const groups = new Map();
  const missing = [];
  for (const cp of codePoints) {
    let file;
    let key;
    for (const p of PRIMARY) {
      if ((await load(p.file)).has.has(cp)) {
        ({ file, key } = p);
        break;
      }
    }
    if (!file) {
      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i];
        if (!s.ranges.some(([a, b]) => cp >= a && cp <= b)) continue;
        if (!(await load(s.file)).has.has(cp)) continue;
        file = s.file;
        key = s.file.match(/noto-serif-sc-(.+)-400-normal/)?.[1].replace(/\[|\]/g, '') ?? 'extra';
        break;
      }
    }
    if (!file) {
      missing.push(String.fromCodePoint(cp));
      continue;
    }
    if (!groups.has(file)) groups.set(file, { key, buf: fonts.get(file).buf, cps: [] });
    groups.get(file).cps.push(cp);
  }
  return { groups, missing };
}

/** 构建完成后：收集文字 → 分组 → 裁剪 → 写 CSS → 改写页面里的引用 */
export async function buildArticleFont(distDir, logger) {
  const distPath = fileURLToPath(distDir).replace(/\\/g, '/').replace(/\/$/, '');
  const pages = [];
  for (const file of await listHtml(distPath)) {
    if (file.startsWith(`${distPath}/admin/`)) continue;
    const html = await readFile(file, 'utf8');
    const links = findFontLinks(html);
    if (links.length) pages.push({ file, html, links });
  }
  if (!pages.length) return;

  // 空格一定要放进去：缺了它，英文单词之间会换成系统字体的空格，间距变宽、换行位置也会变
  const codePoints = new Set([0x20, 0xa0]);
  for (const { html } of pages) {
    for (const ch of visibleText(html)) {
      const cp = ch.codePointAt(0);
      if (cp >= 0x20) codePoints.add(cp);
    }
  }

  const { groups, missing } = await groupCodePoints(codePoints);

  const outDir = `${distPath}/fonts`;
  await mkdir(outDir, { recursive: true });
  const faces = [];
  let total = 0;
  for (const { key, buf, cps } of groups.values()) {
    const subset = await subsetFont(buf, String.fromCodePoint(...cps), { targetFormat: 'woff2' });
    const name = `article-serif-${key}-${shortHash(subset)}.woff2`;
    await writeFile(`${outDir}/${name}`, subset);
    total += subset.length;
    faces.push(
      `@font-face {\n  font-family: '${FAMILY}';\n  font-style: normal;\n  font-display: swap;\n  font-weight: 400;\n` +
        `  src: url('./${name}') format('woff2');\n  unicode-range: ${toUnicodeRange(cps)};\n}`,
    );
  }

  const count = codePoints.size - missing.length;
  const css =
    `/* 由 scripts/article-font.mjs 在构建时生成：思源宋体（OFL，授权见 /fonts/NotoSerifSC-OFL.txt），只含文章页用到的 ${count} 个字 */\n` +
    faces.join('\n') +
    '\n';
  const cssName = `article-serif-${shortHash(css)}.css`;
  await writeFile(`${outDir}/${cssName}`, css);
  for (const { file, html, links } of pages) {
    await writeFile(file, rewriteFontLinks(html, links, `/fonts/${cssName}`));
  }

  logger.info(
    `文章宋体：${pages.length} 个页面，${count} 个字，${groups.size} 个文件，共 ${(total / 1024).toFixed(1)} KB（${cssName}）`,
  );
  if (missing.length) {
    logger.info(`文章宋体：字体里没有、会用系统字体显示的字：${missing.join(' ')}`);
  }
}

/** 本地开发：直接给出 @fontsource 的整套分片 */
async function devCss() {
  const css = await readFile(new URL('400.css', PKG), 'utf8');
  // /@fs/ 后面接绝对路径：Windows 是 D:/…，Linux / macOS 去掉开头的 /。
  // 只编码网址里不能直接出现的字符（空格、中文、引号等），@ 和 : 保持原样，否则 Vite 找不到文件。
  // 路径里有 # 或 ? 时仍然打不开（Vite 不解码这两个），这种目录名请避免。
  const encode = (s) => s.replace(/[^A-Za-z0-9\-._~!$&()*+,;=:@/]/gu, (ch) => (ch === "'" ? '%27' : encodeURIComponent(ch)));
  const base = encode(fileURLToPath(FILES).replace(/\\/g, '/').replace(/^\//, ''));
  return css.replace(/url\(\.\/files\/([^)]+)\)/g, (_, file) => `url('/@fs/${base}${encode(file)}')`);
}

export const articleFont = {
  name: 'cmyy-article-font',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.use(async (req, res, next) => {
        if (req.url?.split('?')[0] !== ARTICLE_FONT_CSS) return next();
        try {
          res.setHeader('Content-Type', 'text/css; charset=utf-8');
          res.end(await devCss());
        } catch (error) {
          next(error);
        }
      });
    },
    'astro:build:done': async ({ dir, logger }) => {
      await buildArticleFont(dir, logger);
    },
  },
};
