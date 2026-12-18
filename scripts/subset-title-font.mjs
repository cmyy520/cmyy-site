// 生成英文标题字体 Archivo（斜体可变字体，OFL 授权）的精简版。
// 网站只用它写英文：弹层大标题、标题下的说明小字、文章页顶上的小标签，长条栏目名的后备文字。
// 原文件 99KB 含整套西文字母和全部粗细、宽窄；这里只留基本英文字符（空格到 ~），
// 粗细只留 700–900、宽窄只留 100%–125%（网站实际用到的范围），外观不变，约 27KB。
// 网站上出现带重音的字母（如 é）时，会用系统无衬线字体显示那个字母。
// 改了上面这些用法（比如要更细的字重）时，改下面的 AXES 和 global.css 里 @font-face 的范围，再运行 npm run fonts。
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import subsetFont from 'subset-font';

const SOURCE = new URL(
  '../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-italic.woff2',
  import.meta.url,
);
const OUTPUT = new URL('../public/fonts/archivo-title-subset.woff2', import.meta.url);
// OFL 要求再分发字体时附上授权文本，和字体放在一起发布
const LICENSE = new URL('../node_modules/@fontsource-variable/archivo/LICENSE', import.meta.url);
const LICENSE_OUT = new URL('../public/fonts/Archivo-OFL.txt', import.meta.url);

const AXES = { wdth: { min: 100, max: 125 }, wght: { min: 700, max: 900 } };
let chars = '';
for (let c = 0x20; c <= 0x7e; c++) chars += String.fromCharCode(c);

const source = await readFile(SOURCE);
const subset = await subsetFont(source, chars, { targetFormat: 'woff2', variationAxes: AXES });
await writeFile(OUTPUT, subset);
await copyFile(LICENSE, LICENSE_OUT);
console.log(`archivo-title-subset.woff2: ${chars.length} 个字符，${(subset.length / 1024).toFixed(1)} KB`);
