/**
 * 弹层的"抽文件"动效：弹层像一份档案，从被点的那根长条里抽出来，再展开到屏幕中间；
 * 关闭时倒放，收回原长条。
 *
 * 做法：弹层里有一张平时透明的"档案纸"（.sheet）。打开时它从长条的位置和大小出发，
 * 先往上抽出一点，再展开到内容的范围；快到位时标题、三行、BACK 依次出现，档案纸随后淡出
 * （内容本身没有底板，和草稿 v10 一样）。关闭时内容先淡出，档案纸再收回长条，然后才真正关闭弹层。
 *
 * 动画期间内容是 inert（不能聚焦、不能点）：焦点先放在弹层本身，内容全部出现后再交给 BACK；
 * 关闭时内容一开始淡出就不能再点，免得按 Enter 跳进正在消失的链接。
 *
 * 用 Web Animations API，随时可以打断：开到一半就关，档案纸从当时的位置收回，
 * 还没出现的内容保持隐藏。系统开启"减少动态效果"时不播动画，直接开关。
 */

type State = 'closed' | 'opening' | 'open' | 'closing';
interface Motion {
  state: State;
  /** 每开关一次加一。旧一轮的动画回调发现编号对不上，就什么都不做 */
  round: number;
  anims: Animation[];
  /** 标题、三行、BACK 的出现动画；关闭时暂停在当前透明度，不让没出现的内容闪出来 */
  items: Animation[];
}
interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

const SHEET_MS = 300;   // 档案纸从长条展开到中间
const REVEAL_AT = 210;  // 档案纸快到位时，内容开始出现
const STEP_MS = 30;     // 标题、三行、BACK 之间错开
const ITEM_MS = 200;    // 每一项出现用时
const CLOSE_MS = 360;   // 关闭：内容淡出 + 档案纸收回
const LIFT = 36;        // 先往上抽出的距离（px）
const EASE = 'cubic-bezier(.2, .7, .2, 1)';
const SHEET_BG = 'rgb(21, 21, 21)';

const motions = new WeakMap<HTMLDialogElement, Motion>();

function motionOf(dialog: HTMLDialogElement): Motion {
  let m = motions.get(dialog);
  if (!m) {
    m = { state: 'closed', round: 0, anims: [], items: [] };
    motions.set(dialog, m);
  }
  return m;
}

function stop(m: Motion): void {
  [...m.anims, ...m.items].forEach((a) => a.cancel());
  m.anims = [];
  m.items = [];
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const toBox = (r: DOMRect): Box => ({ left: r.left, top: r.top, width: r.width, height: r.height });
const lifted = (b: Box): Box => ({ ...b, top: b.top - LIFT });
const frame = (b: Box, extra: Keyframe = {}): Keyframe => ({
  left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px`, ...extra,
});

/** 档案纸展开后的范围：内容四周留一点边，不超出屏幕 */
function targetBox(panel: HTMLElement): Box {
  const r = panel.getBoundingClientRect();
  const pad = 28;
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  const left = Math.max(8, r.left - pad);
  const top = Math.max(8, r.top - pad);
  const right = Math.min(vw - 8, r.right + pad);
  const bottom = Math.min(vh - 8, r.bottom + pad);
  return { left, top, width: right - left, height: bottom - top };
}

/** 依次出现的内容：标题、说明小字、副标题、三行、BACK */
function revealItems(panel: HTMLElement): HTMLElement[] {
  return [...panel.querySelectorAll<HTMLElement>(':scope > .title, :scope > .tagline, :scope > .sub, .row, :scope > .back')];
}

function parts(dialog: HTMLDialogElement) {
  return {
    sheet: dialog.querySelector<HTMLElement>('.sheet'),
    panel: dialog.querySelector<HTMLElement>('.panel'),
  };
}

/** 内容可以操作了：解除 inert，焦点交给 BACK（弹层自带 autofocus 的按钮） */
function settleOpen(dialog: HTMLDialogElement, panel: HTMLElement | null): void {
  if (!panel?.inert) return;
  panel.inert = false;
  dialog.querySelector<HTMLElement>('[autofocus]')?.focus();
}

/**
 * 打开弹层，档案纸从 opener（被点的长条）里抽出来。
 * prepare 在弹层显示后、量终点位置前运行（用来先排好大标题，免得量完尺寸又变）。
 */
export function openWithMotion(dialog: HTMLDialogElement, opener: HTMLElement, prepare?: () => void): void {
  const m = motionOf(dialog);
  stop(m);
  const round = ++m.round;
  const { sheet, panel } = parts(dialog);
  const from = opener.getBoundingClientRect();
  const animate = !reducedMotion() && !!sheet && !!panel && from.width > 0 && from.height > 0;

  // 动画期间内容不能聚焦：showModal 会把焦点放在弹层本身
  if (animate) panel.inert = true;
  dialog.showModal();
  prepare?.();
  m.state = 'open';
  if (!animate) return;

  m.state = 'opening';
  const color = getComputedStyle(opener).backgroundColor;
  const start = toBox(from);
  const end = targetBox(panel);

  // 两段各用各的缓动：先从长条里往上抽出，再展开到中间
  const move = sheet.animate(
    [
      frame(start, { backgroundColor: color, easing: 'ease-out' }),
      frame(lifted(start), { backgroundColor: color, offset: 0.3, easing: EASE }),
      frame(end, { backgroundColor: SHEET_BG }),
    ],
    { duration: SHEET_MS, fill: 'forwards' },
  );
  const show = sheet.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], {
    duration: SHEET_MS + 220,
    fill: 'forwards',
  });
  m.anims = [move, show];
  m.items = revealItems(panel).map((el, i) =>
    el.animate(
      [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
      { duration: ITEM_MS, delay: REVEAL_AT + i * STEP_MS, easing: 'ease-out', fill: 'backwards' },
    ),
  );

  Promise.all([...m.anims, ...m.items].map((a) => a.finished)).then(
    () => {
      if (m.round !== round || m.state !== 'opening') return;
      m.state = 'open';
      settleOpen(dialog, panel);
    },
    () => {}, // 被打断（开到一半就关了），不用处理
  );
}

/**
 * 关闭弹层：内容淡出，档案纸收回 opener，播完才真正 close()。
 * close() 会触发 close 事件，焦点由页面脚本还给长条。
 */
export function closeWithMotion(dialog: HTMLDialogElement, opener: HTMLElement | undefined): void {
  const m = motionOf(dialog);
  if (!dialog.open || m.state === 'closing') return;

  const { sheet, panel } = parts(dialog);
  const to = opener?.getBoundingClientRect();
  if (reducedMotion() || !opener || !sheet || !panel || !to || !to.width || !to.height) {
    dialog.close();
    return;
  }

  // 从档案纸当前的样子收回：开到一半时它还在路上；已经打开时它在内容后面、是透明的
  const midway = m.state === 'opening';
  const sheetStyle = getComputedStyle(sheet);
  const current = midway ? toBox(sheet.getBoundingClientRect()) : targetBox(panel);
  const currentBg = midway ? sheetStyle.backgroundColor : SHEET_BG;
  const currentOpacity = midway ? Number(sheetStyle.opacity) : 0;

  // 内容停在当前透明度（还没出现的继续隐藏），整体再淡出；从这一刻起不能再点
  m.items.forEach((a) => a.pause());
  m.anims.forEach((a) => a.cancel());
  m.anims = [];
  const round = ++m.round;
  m.state = 'closing';
  // 焦点先移到弹层本身，再把内容设为 inert，免得焦点掉到页面上
  dialog.focus({ preventScroll: true });
  panel.inert = true;

  const color = getComputedStyle(opener).backgroundColor;
  const end = toBox(to);

  const fadeContent = panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
  const move = sheet.animate(
    [
      frame(current, { backgroundColor: currentBg, opacity: currentOpacity }),
      frame(current, { backgroundColor: SHEET_BG, opacity: 1, offset: 0.25, easing: 'ease-in-out' }),
      frame(lifted(end), { backgroundColor: color, opacity: 1, offset: 0.75, easing: 'ease-in' }),
      frame(end, { backgroundColor: color, opacity: 1 }),
    ],
    { duration: CLOSE_MS, fill: 'forwards' },
  );
  m.anims = [fadeContent, move];
  try {
    // 遮罩一起淡出。浏览器不认 pseudoElement 时，动画会落到整个弹层上，那就不要它，遮罩在最后一下消失。
    // 从遮罩当前的透明度开始：刚打开就关时，它的淡入还没播完，不要先跳到全黑再淡出
    const shown = Number(getComputedStyle(dialog, '::backdrop').opacity);
    const from = Number.isFinite(shown) ? shown : 1;
    const backdrop = dialog.animate([{ opacity: from }, { opacity: 0 }], {
      duration: CLOSE_MS, fill: 'forwards', pseudoElement: '::backdrop',
    });
    if ((backdrop.effect as KeyframeEffect | null)?.pseudoElement === '::backdrop') m.anims.push(backdrop);
    else backdrop.cancel();
  } catch {
    /* 忽略 */
  }

  move.finished.then(
    () => { if (m.round === round && m.state === 'closing' && dialog.open) dialog.close(); },
    () => {}, // 被打断（例如浏览器强制关闭了弹层），close 事件里会收尾
  );
}

/** 弹层已经关闭（任何方式）：停掉残留的动画、恢复内容，下次打开从头开始 */
export function resetMotion(dialog: HTMLDialogElement): void {
  const m = motionOf(dialog);
  stop(m);
  m.state = 'closed';
  const { panel } = parts(dialog);
  if (panel) panel.inert = false;
}

/** 窗口大小变了（缩放、旋转屏幕）：起点终点都已过时，直接跳到这一轮动画的结尾 */
export function finishMotion(dialog: HTMLDialogElement): void {
  const m = motionOf(dialog);
  if (m.state === 'opening') {
    [...m.anims, ...m.items].forEach((a) => a.finish());
  } else if (m.state === 'closing') {
    m.anims.forEach((a) => a.finish()); // 档案纸动画结束后会 close()
  }
}
