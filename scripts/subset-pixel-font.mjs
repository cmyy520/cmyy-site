// 生成网站用的像素字体子集（Fusion Pixel 12px，OFL 授权）。
// 原字体 3MB 多，网页只需要用到的字符，所以裁剪成很小的 woff2。
// 用法：npm run fonts
// 以后页面里出现新的字（例如中文标题），把字加进 EXTRA_CHARS 再运行一次。
import { readFile, writeFile } from 'node:fs/promises';
import subsetFont from 'subset-font';

const SOURCE = new URL('../node_modules/@fontpkg/fusion-pixel/fusion-pixel.ttf', import.meta.url);
const OUTPUT = new URL('../public/fonts/fusion-pixel-subset.woff2', import.meta.url);

// 所有可见 ASCII 字符 + 少量符号和左栏中文标识
let ascii = '';
for (let c = 0x20; c <= 0x7e; c++) ascii += String.fromCharCode(c);
const EXTRA_CHARS = '·…‹›←→↗陈末忆雨展示页';

const source = await readFile(SOURCE);
const subset = await subsetFont(source, ascii + EXTRA_CHARS, { targetFormat: 'woff2' });
await writeFile(OUTPUT, subset);
console.log(`fusion-pixel-subset.woff2: ${(subset.length / 1024).toFixed(1)} KB`);
