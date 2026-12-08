/**
 * 首页长条上的"像素书法数字"1–6（2026-12-09 主人选定）。
 *
 * 字形是本站原创的：每个数字由几笔"笔画骨架"组成，沿骨架按毛笔的写法给粗细——
 *   - 起笔顿一下更粗，收笔逐渐变细出锋；
 *   - 模拟毛笔斜着落纸（笔锋角度 NIB）：横向细、竖向粗；
 *   - 整体右倾（SLANT）。
 * 然后落到方格上变成像素（COLS 格宽，"细颗粒"），收笔处在笔画中间留一些空格做"飞白"。
 *
 * 在构建时运行（ColumnStrip.astro 的 frontmatter 里调用），输出一条 SVG path，网页里不需要跑脚本。
 * 想调字形：改 STROKES 里的骨架点（坐标系宽 100、高 140）或下面几个参数。
 */

type Point = [number, number];
interface Stroke {
  pts: Point[];
  /** 笔画基础粗细 */
  w: number;
}

const STROKES: Record<number, Stroke[]> = {
  1: [{ pts: [[30, 30], [46, 16], [56, 12], [54, 40], [50, 80], [45, 132]], w: 22 }],
  2: [{ pts: [[16, 42], [28, 18], [52, 8], [76, 20], [74, 48], [50, 80], [24, 112], [14, 128], [40, 120], [68, 120], [94, 110]], w: 21 }],
  3: [
    { pts: [[18, 30], [40, 10], [68, 12], [76, 34], [58, 56], [40, 64]], w: 19 },
    { pts: [[40, 64], [68, 70], [82, 96], [70, 122], [42, 134], [14, 120]], w: 22 },
  ],
  4: [
    { pts: [[62, 8], [44, 42], [22, 78], [12, 94], [44, 90], [72, 88], [96, 82]], w: 18 },
    { pts: [[72, 44], [70, 80], [66, 110], [62, 136]], w: 24 },
  ],
  5: [
    { pts: [[34, 18], [60, 13], [90, 6]], w: 17 },
    { pts: [[34, 18], [30, 42], [26, 64], [50, 54], [76, 62], [86, 90], [74, 120], [44, 134], [12, 118]], w: 22 },
  ],
  6: [{ pts: [[80, 8], [52, 26], [30, 56], [20, 92], [28, 124], [54, 136], [80, 118], [82, 92], [60, 76], [36, 82], [24, 102]], w: 21 }],
};

const W = 100;
const H = 140;
const COLS = 26;                    // 细颗粒：字宽约 26 格
const SLANT = 0.17;                 // 右倾
const NIB = (-35 * Math.PI) / 180;  // 笔锋角度

interface Sample { x: number; y: number; t: number; ang: number; r: number }

/** Catmull-Rom 曲线：把骨架点连成顺滑的笔路，并记下每一点的走向 */
function sample(pts: Point[], n = 500): Omit<Sample, 'r'>[] {
  const P = [pts[0], ...pts, pts[pts.length - 1]];
  const seg = P.length - 3;
  const out: Omit<Sample, 'r'>[] = [];
  for (let k = 0; k <= n; k++) {
    const u = (k / n) * seg;
    const i = Math.min(Math.floor(u), seg - 1);
    const t = u - i;
    const [p0, p1, p2, p3] = [P[i], P[i + 1], P[i + 2], P[i + 3]];
    const f = (a: number, b: number, c: number, d: number) =>
      0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    out.push({ x: f(p0[0], p1[0], p2[0], p3[0]), y: f(p0[1], p1[1], p2[1], p3[1]), t: k / n, ang: 0 });
  }
  out.forEach((p, k) => {
    const a = out[Math.max(0, k - 2)];
    const b = out[Math.min(out.length - 1, k + 2)];
    p.ang = Math.atan2(b.y - a.y, b.x - a.x);
  });
  return out;
}

/** 毛笔笔压：起笔顿重，最后约三成逐渐出锋 */
function pressure(t: number): number {
  const press = 1 + 0.7 * Math.exp(-(((t - 0.03) / 0.06) ** 2));
  const tail = t > 0.68 ? 0.1 + 0.9 * ((1 - t) / 0.32) ** 0.9 : 1;
  return press * tail;
}

/** 固定的伪随机：每次构建画出来都一样 */
function hash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const N4: Point[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const N8: Point[] = [...N4, [1, 1], [-1, -1], [1, -1], [-1, 1]];

/** 一个数字落到方格上之后，被填上的格子（以格为单位的坐标） */
function cellsOf(digit: number): Point[] {
  const cell = W / COLS;
  const rows = Math.round(H / cell);
  const samples: Sample[] = (STROKES[digit] ?? []).flatMap((s) =>
    sample(s.pts).map((p) => ({
      ...p,
      r: (s.w * pressure(p.t) * (0.42 + 0.58 * Math.abs(Math.sin(p.ang - NIB)))) / 2,
    })),
  );

  const grid = new Map<string, number>(); // 格子 → 最近笔画点的 t（判断是不是收笔段）
  for (let gy = -1; gy < rows + 1; gy++) {
    for (let gx = -3; gx < COLS + 10; gx++) {
      const cy = (gy + 0.5) * cell;
      const cx = (gx + 0.5) * cell - (H - cy) * SLANT; // 反向剪切，得到右倾的字
      let best = Infinity;
      let bestT = 0;
      for (const p of samples) {
        const d = Math.hypot(p.x - cx, p.y - cy) - p.r;
        if (d < best) { best = d; bestT = p.t; }
      }
      if (best <= cell * 0.2) grid.set(`${gx},${gy}`, bestT);
    }
  }

  const has = (x: number, y: number) => grid.has(`${x},${y}`);
  // 飞白：收笔段随机空掉笔画中间的格子（四周都有笔画的才空，避免把边缘啃成碎点）
  const kept: Point[] = [];
  for (const [key, t] of grid) {
    const [x, y] = key.split(',').map(Number);
    const inner = N4.filter(([dx, dy]) => has(x + dx, y + dy)).length >= 3;
    if (t > 0.6 && inner && hash(x, y) < (t - 0.6) * 1.6) continue;
    kept.push([x, y]);
  }
  // 去掉孤零零的单个格子
  const keptSet = new Set(kept.map(([x, y]) => `${x},${y}`));
  return kept.filter(([x, y]) => N8.some(([dx, dy]) => keptSet.has(`${x + dx},${y + dy}`)));
}

/** 所有数字共用的画布范围（以格为单位），保证六个数字大小、基线一致 */
const BOX = (() => {
  const all = [1, 2, 3, 4, 5, 6].flatMap(cellsOf);
  const xs = all.map(([x]) => x);
  const ys = all.map(([, y]) => y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) + 1 - x, height: Math.max(...ys) + 1 - y };
})();

export interface BrushDigit {
  /** SVG viewBox，所有数字一样 */
  viewBox: string;
  /** 画布高度（给渐变用） */
  top: number;
  bottom: number;
  /** 所有格子合成的一条 path：同一行相邻的格子并成一段 */
  d: string;
}

export function brushDigit(digit: number): BrushDigit {
  const rows = new Map<number, number[]>();
  for (const [x, y] of cellsOf(digit)) {
    if (!rows.has(y)) rows.set(y, []);
    rows.get(y)!.push(x);
  }
  let d = '';
  for (const [y, xs] of [...rows].sort((a, b) => a[0] - b[0])) {
    xs.sort((a, b) => a - b);
    let start = xs[0];
    let prev = xs[0];
    for (const x of [...xs.slice(1), Infinity]) {
      if (x === prev + 1) { prev = x; continue; }
      d += `M${start} ${y}h${prev + 1 - start}v1h${start - prev - 1}z`;
      start = prev = x;
    }
  }
  return {
    viewBox: `${BOX.x} ${BOX.y} ${BOX.width} ${BOX.height}`,
    top: BOX.y,
    bottom: BOX.y + BOX.height,
    d,
  };
}

/** 画布的高宽比，CSS 用它算数字高度和标签位置 */
export const BRUSH_DIGIT_RATIO = BOX.height / BOX.width;
