/**
 * 耳机页正文的小处理（在构建时对生成好的 HTML 做，不需要额外的 Markdown 插件）：
 * 1. 「### 器材名：短评」拆成大字器材名 + 小字短评。读屏仍按原句连读（冒号保留在隐藏文字里）。
 * 2. 去掉正文里写给自己看的 HTML 注释，免得出现在网页源码里。
 * 只处理纯文字标题；标题里有链接、加粗等就原样保留。
 */
export function splitGearHeadings(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->\s*/g, '')
    .replace(/<h3([^>]*)>([^<]*?)：([^<]+)<\/h3>/g, (whole, attrs: string, name: string, take: string) => {
      if (!name.trim() || !take.trim()) return whole;
      return `<h3${attrs}><span class="gear-name">${name.trim()}</span>`
        + `<span class="visually-hidden">：</span>`
        + `<span class="gear-take">${take.trim()}</span></h3>`;
    });
}
