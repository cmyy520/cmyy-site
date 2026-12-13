/** 首页 CMYY 标识。构建时画出字面和三层倒影，投影在 SVG 里复用字面。 */
const C = [
  '..#######', '.########', '####...##', '###......', '###......', '###......',
  '###......', '###......', '####...##', '.########', '..#######',
];
const M = [
  '###.....###', '####...####', '#####.#####', '###.###.###', '###..#..###',
  '###.....###', '###.....###', '###.....###', '###.....###', '###.....###', '###.....###',
];
const Y = [
  '###...###', '###...###', '###...###', '.###.###.', '..#####..', '...###...',
  '...###...', '...###...', '...###...', '...###...', '...###...',
];
const layout = [[C, 0], [M, 2], [Y, 0], [Y, 3]] as const;

function run(x: number, y: number, width: number): string {
  return `M${x} ${y}h${width}v1h-${width}z`;
}

export function pixelLogo() {
  let face = '';
  const reflection = ['', '', ''];
  let left = 0;
  for (const [glyph, top] of layout) {
    glyph.forEach((row, y) => {
      for (const match of row.matchAll(/#+/g)) {
        face += run(left + match.index, top + y, match[0].length);
      }
    });

    // 各字底边空一行再向下倒映。用整幅图的坐标筛点，错落的字母共用同一片水纹。
    for (let depth = 0; depth < 7; depth++) {
      const row = glyph[glyph.length - 1 - depth];
      const y = top + glyph.length + 1 + depth;
      const layer = depth === 0 ? 0 : depth <= 2 ? 1 : 2;
      for (let dx = 0; dx < row.length; dx++) {
        const x = left + dx;
        if (row[dx] === '#' && (x + y) % (2 ** layer) === 0) {
          reflection[layer] += run(x, y, 1);
        }
      }
    }
    left += glyph[0].length + 1;
  }
  return { face, reflection };
}
