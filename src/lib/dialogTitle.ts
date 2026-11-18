/**
 * 弹层大标题的最后处理：等字体加载好后量出文字大小，
 * 设置 SVG 的显示范围，并切出两道"标牌切口"：
 *   1. 第二个字母中间一道细缝
 *   2. 最后一个字母左下角斜切一刀
 */
const TITLE_FONT = 'italic 900 100px "Archivo Variable"';

export function preloadTitleFont(): void {
  document.fonts?.load(TITLE_FONT).catch(() => {});
}

export async function fitTitle(dialog: HTMLElement): Promise<void> {
  const svg = dialog.querySelector<SVGSVGElement>('[data-title-svg]');
  if (!svg || svg.dataset.fitted) return;
  try {
    await document.fonts?.load(TITLE_FONT);
  } catch {
    /* 字体加载失败时用后备字体继续 */
  }
  const text = svg.querySelector<SVGTextElement>('text.t');
  const cuts = svg.querySelector<SVGGElement>('.cuts');
  if (!text || !cuts) return;

  const box = text.getBBox();
  if (!box.width) return; // 弹层还没显示出来，量不到尺寸

  const ns = 'http://www.w3.org/2000/svg';
  const count = text.getNumberOfChars();

  if (count > 1) {
    const a = text.getStartPositionOfChar(1);
    const b = text.getEndPositionOfChar(1);
    const slit = document.createElementNS(ns, 'rect');
    slit.setAttribute('x', String(a.x - 4));
    slit.setAttribute('y', String(box.y + box.height * 0.5));
    slit.setAttribute('width', String(b.x - a.x + 12));
    slit.setAttribute('height', '6');
    cuts.append(slit);
  }

  const last = text.getStartPositionOfChar(count - 1);
  const y1 = box.y + box.height * 0.72;
  const y2 = box.y + box.height + 10;
  const wedge = document.createElementNS(ns, 'polygon');
  wedge.setAttribute('points', `${last.x - 10},${y1} ${last.x + 30},${y1} ${last.x + 18},${y2} ${last.x - 24},${y2}`);
  cuts.append(wedge);

  const width = box.width + box.height * 0.15;
  svg.setAttribute('viewBox', `${box.x - 10} ${box.y - 6} ${width + 20} ${box.height + 16}`);
  svg.dataset.fitted = '1';
}
