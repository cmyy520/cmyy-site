/**
 * 分享预览图（1200×630）：链接发到聊天软件、社交平台时显示的那张图。
 * 构建时用首页同一套像素图形拼成 SVG，再由 src/pages/og.png.ts 转成 PNG，不用另外画图，
 * 以后改了标识或栏目，重新构建就跟着变。图里不放文字（转 PNG 时用不了网页字体），只用像素图形。
 */
import { brushDigit } from './brushDigits';
import { pixelLogo } from './pixelLogo';
import { pixelWord } from './pixelWords';
import { site } from '../data/site';

export const SHARE_W = 1200;
export const SHARE_H = 630;

/** 首页长条的颜色：前三条暗橘，后三条石墨灰；数字是"刻在长条里"的颜色 */
const STRIPS = [
  { bg: '#8e4b22', num: '#b5632e', line: 'rgba(255,138,54,.75)' },
  { bg: '#82441f', num: '#b5632e', line: 'rgba(255,138,54,.75)' },
  { bg: '#8e4b22', num: '#b5632e', line: 'rgba(255,138,54,.75)' },
  { bg: '#2b2b2b', num: '#4a4744', line: 'rgba(255,138,54,.25)' },
  { bg: '#242424', num: '#4a4744', line: 'rgba(255,138,54,.25)' },
  { bg: '#2b2b2b', num: '#4a4744', line: 'rgba(255,138,54,.25)' },
];

export function shareCardSvg(): string {
  const { face, reflection } = pixelLogo();
  const parts: string[] = [];

  // 左边：深色底 + CMYY 标识 + 三个英文单词（和首页左栏同色）
  const left = 80;
  const top = 125;                      // 标识 + 三个单词整组约 380px 高，上下居中
  const cell = 9;                       // CMYY 一格 9px：42 格宽 = 378px
  parts.push(`<rect width="${SHARE_W}" height="${SHARE_H}" fill="#0b0b0b"/>`);
  parts.push(
    `<g transform="translate(${left} ${top}) scale(${cell})" shape-rendering="crispEdges">` +
      `<path d="${face}" transform="translate(1 1)" fill="#161c28"/>` +
      `<path d="${reflection[0]}" fill="#2b3547"/>` +
      `<path d="${reflection[1]}" fill="#232c3b"/>` +
      `<path d="${reflection[2]}" fill="#5e3b22"/>` +
      `<path d="${face}" fill="#8ea2c0"/>` +
    `</g>`,
  );
  const small = 4;                      // 英文一格 4px
  site.brand.words.forEach((word, i) => {
    const w = pixelWord(word);
    const y = top + 23 * cell + 30 + i * (w.rows + 3) * small;
    parts.push(
      `<g transform="translate(${left} ${y}) scale(${small})" shape-rendering="crispEdges">` +
        `<path d="${w.d}" transform="translate(1 1)" fill="#101317"/>` +
        `<path d="${w.d}" fill="#6b7c93"/>` +
      `</g>`,
    );
  });

  // 右边：六条竖长条，单号数字靠上、双号靠下，和首页一样
  const x0 = 560;
  const stripW = (SHARE_W - x0) / STRIPS.length;
  STRIPS.forEach((s, i) => {
    const x = x0 + i * stripW;
    parts.push(`<rect x="${x}" y="0" width="${stripW}" height="${SHARE_H}" fill="${s.bg}"/>`);
    parts.push(`<rect x="${x}" y="0" width="2" height="${SHARE_H}" fill="rgba(0,0,0,.35)"/>`);
    parts.push(`<rect x="${x}" y="${SHARE_H - 3}" width="${stripW}" height="3" fill="${s.line}"/>`);
    const digit = brushDigit(i + 1);
    const [vbX, vbY, vbW] = digit.viewBox.split(' ').map(Number);
    const scale = (stripW * 0.58) / vbW;   // 数字宽约为长条宽的 58%，和首页一样
    const dx = x + (stripW - vbW * scale) / 2;
    const dy = i % 2 === 0 ? SHARE_H * 0.12 : SHARE_H * 0.5;
    parts.push(
      `<g transform="translate(${dx} ${dy}) scale(${scale}) translate(${-vbX} ${-vbY})" shape-rendering="crispEdges">` +
        `<path d="${digit.d}" transform="translate(.35 .35)" fill="rgba(0,0,0,.35)"/>` +
        `<path d="${digit.d}" fill="${s.num}"/>` +
      `</g>`,
    );
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_W}" height="${SHARE_H}" viewBox="0 0 ${SHARE_W} ${SHARE_H}">${parts.join('')}</svg>`;
}
