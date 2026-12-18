/**
 * 分享预览图 /og.png：构建时由 lib/shareCard.ts 画成 SVG，再用 sharp 转成 PNG。
 * （聊天软件和社交平台大多不认 SVG 预览图，所以要 PNG。）
 */
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { shareCardSvg } from '../lib/shareCard';

export const GET: APIRoute = async () => {
  const png = await sharp(Buffer.from(shareCardSvg())).png({ compressionLevel: 9, palette: true }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
