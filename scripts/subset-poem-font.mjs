// 生成首页短诗用的宋体子集（思源宋体 Noto Serif SC 400，OFL 授权）。
// 整套中文宋体很大，诗只有四十来个字，所以只裁出诗里用到的字，首页只下载这一个小文件。
// 诗的原文在 src/data/site.ts 的 poem 里；改了诗以后运行 npm run fonts。
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import subsetFont from 'subset-font';
import { site } from '../src/data/site.ts';

const SOURCE = new URL(
  '../node_modules/@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-400-normal.woff2',
  import.meta.url,
);
const OUTPUT = new URL('../public/fonts/poem-serif-subset.woff2', import.meta.url);
// OFL 要求再分发字体时附上授权文本，和字体放在一起发布
const LICENSE = new URL('../node_modules/@fontsource/noto-serif-sc/LICENSE', import.meta.url);
const LICENSE_OUT = new URL('../public/fonts/NotoSerifSC-OFL.txt', import.meta.url);

const text = site.poem.flat().join('');
const chars = [...new Set(text)].join('');

const source = await readFile(SOURCE);
const subset = await subsetFont(source, chars, { targetFormat: 'woff2' });
await writeFile(OUTPUT, subset);
await copyFile(LICENSE, LICENSE_OUT);
console.log(`poem-serif-subset.woff2: ${chars.length} 个字，${(subset.length / 1024).toFixed(1)} KB`);
