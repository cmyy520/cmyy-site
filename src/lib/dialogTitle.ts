/**
 * 弹层大标题的最后处理：量出文字大小，设置 SVG 的显示范围，
 * 并切出两道"标牌切口"：
 *   1. 第二个字母中间一道细缝
 *   2. 最后一个字母左下角斜切一刀
 *
 * 字体还没下载完时，先按当前（后备）字体量一次，保证标题不会超出屏幕；
 * 字体到了再重新量一次。每次量都会替换掉旧的切口，不会叠加。
 */
const TITLE_FONT = 'italic 900 100px "Archivo Variable"';

export function preloadTitleFont(): void {
  document.fonts?.load(TITLE_FONT).catch(() => {});
}

/**
 * 标题实际用到的字体文件是否已下载。传入标题文字，检查的是包含这些字符的那部分字体：
 * 以后标题里出现特殊字母时，不会因为基础字母已下载就误判为就绪。
 * 浏览器不支持 document.fonts 时没法等，直接当作已就绪。
 */
function titleFontReady(text: string): boolean {
  return !document.fonts || document.fonts.check(TITLE_FONT, text);
}

/** 按当前字体量一次标题。量不到尺寸（弹层没显示）时返回 false。 */
function measure(svg: SVGSVGElement): boolean {
  const text = svg.querySelector<SVGTextElement>('text.t');
  const cuts = svg.querySelector<SVGGElement>('.cuts');
  if (!text || !cuts) return false;

  const box = text.getBBox();
  if (!box.width) return false;

  const ns = 'http://www.w3.org/2000/svg';
  const count = text.getNumberOfChars();
  const shapes: SVGElement[] = [];

  if (count > 1) {
    const a = text.getStartPositionOfChar(1);
    const b = text.getEndPositionOfChar(1);
    const slit = document.createElementNS(ns, 'rect');
    slit.setAttribute('x', String(a.x - 4));
    slit.setAttribute('y', String(box.y + box.height * 0.5));
    slit.setAttribute('width', String(b.x - a.x + 12));
    slit.setAttribute('height', '6');
    shapes.push(slit);
  }

  const last = text.getStartPositionOfChar(count - 1);
  const y1 = box.y + box.height * 0.72;
  const y2 = box.y + box.height + 10;
  const wedge = document.createElementNS(ns, 'polygon');
  wedge.setAttribute('points', `${last.x - 10},${y1} ${last.x + 30},${y1} ${last.x + 18},${y2} ${last.x - 24},${y2}`);
  shapes.push(wedge);

  cuts.replaceChildren(...shapes);

  const width = box.width + box.height * 0.15;
  svg.setAttribute('viewBox', `${box.x - 10} ${box.y - 6} ${width + 20} ${box.height + 16}`);
  return true;
}

export async function fitTitle(dialog: HTMLDialogElement): Promise<void> {
  const svg = dialog.querySelector<SVGSVGElement>('[data-title-svg]');
  if (!svg) return;
  // 每次打开先放开上一轮可能留下的锁定（快速关了又开时，上一轮的 close 收尾可能被跳过）
  releaseTitle(dialog);
  if (svg.dataset.fitted) return;

  const text = svg.querySelector('text.t')?.textContent ?? '';
  const ready = titleFontReady(text);
  if (!measure(svg)) return;
  if (ready) {
    svg.dataset.fitted = '1';
    return;
  }

  // 字体还没到：先把标题区的宽高比按后备字体的结果固定住。字体到了重新量时，
  // 新标题在这个区域里按比例放下（SVG 默认等比居中），下面的说明、三行和 BACK 不会跟着移动。
  // 固定的是比例不是像素高度：等字体期间旋转屏幕、缩放窗口，标题区仍跟着宽度变。
  // 弹层关闭时（或下次打开时）由 releaseTitle 放开，届时字体已就绪，按正常比例显示。
  // 用排版尺寸（不受打开动画里的 transform 影响）
  const art = svg.parentElement;
  if (art?.offsetWidth && art.offsetHeight) svg.style.aspectRatio = `${art.offsetWidth} / ${art.offsetHeight}`;
  try {
    await document.fonts.load(TITLE_FONT, text);
  } catch {
    /* 字体加载失败时保留后备字体的测量结果 */
  }
  // 等字体期间弹层可能已经关了：这时量不到尺寸，留到下次打开再量
  if (dialog.open && measure(svg)) svg.dataset.fitted = '1';
}

/** 弹层关闭后调用：放开 fitTitle 临时固定的标题宽高比 */
export function releaseTitle(dialog: HTMLDialogElement): void {
  const svg = dialog.querySelector<SVGSVGElement>('[data-title-svg]');
  if (svg) svg.style.aspectRatio = '';
}
