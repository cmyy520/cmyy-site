// 生成网站用的像素字体子集（Fusion Pixel 12px 比例宽度、简体中文版，OFL 授权）。
// 原字体 7MB 多，网页只需要用到的字符，所以裁剪成很小的 woff2。
// 用法：npm run fonts
// 以后页面里出现新的字（例如中文标题），把字加进 EXTRA_CHARS 再运行一次。
//
// 字体来源：TakWolf/fusion-pixel-font 官方发布 2026.11.10，
// fusion-pixel-font-12px-proportional-ttf-v2026.11.10.zip 里的 zh_hans 版本，
// 原样放在 fonts-src/fusion-pixel/（附授权文件）。升级时替换这个文件夹，再运行 npm run fonts。
import { cp, readFile, writeFile } from 'node:fs/promises';
import { create as openFont } from 'fontkitten';
import subsetFont from 'subset-font';

const SOURCE_DIR = new URL('../fonts-src/fusion-pixel/', import.meta.url);
const SOURCE = new URL('fusion-pixel-12px-proportional-zh_hans.ttf', SOURCE_DIR);
const OUTPUT = new URL('../public/fonts/fusion-pixel-subset.woff2', import.meta.url);
// OFL 要求再分发字体时附上授权文本。Fusion Pixel 合并了方舟像素、俐方体 11 号、Galmuri 的字形，
// 这几份上游授权也一起发布。
const LICENSE_OUT = new URL('../public/fonts/fusion-pixel-licenses/', import.meta.url);

// 所有可见 ASCII 字符 + 少量符号和左栏中文标识
let ascii = '';
for (let c = 0x20; c <= 0x7e; c++) ascii += String.fromCharCode(c);
// （‹ › 新版字体里没有，页面上那两个箭头用的是 Georgia，所以不放在这里）
const EXTRA_CHARS = '·…←→↗陈末忆雨展示页';

const source = await readFile(SOURCE);
// 字体里没有的字裁不出来，页面上会退回系统字体：提前提醒
const available = new Set(openFont(source).characterSet);
const missing = [...new Set(ascii + EXTRA_CHARS)].filter((ch) => !available.has(ch.codePointAt(0)));
if (missing.length) console.warn(`注意：像素字体里没有这些字，页面上会用系统字体显示：${missing.join(' ')}`);
const subset = await subsetFont(source, ascii + EXTRA_CHARS, { targetFormat: 'woff2' });
await writeFile(OUTPUT, subset);
await cp(new URL('OFL.txt', SOURCE_DIR), new URL('OFL.txt', LICENSE_OUT), { recursive: true });
await cp(new URL('LICENSES/', SOURCE_DIR), new URL('LICENSES/', LICENSE_OUT), { recursive: true });
console.log(`fusion-pixel-subset.woff2: ${(subset.length / 1024).toFixed(1)} KB`);
