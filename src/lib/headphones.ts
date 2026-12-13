import { z } from 'astro/zod';

const required = '请填写文字，不能只填空格。';
const text = z.string({ error: required }).trim().min(1, required);
function list<T extends z.ZodType>(schema: T) {
  const message = '请至少添加一项。';
  return z.array(schema, { error: message }).min(1, message);
}

const paragraph = z.object({
  kind: z.enum(['normal', 'caution'], { error: '请选择普通正文或提醒框。' }),
  text,
}, { error: '请填写这一段的类型和内容。' });
const item = z.object({
  name: text,
  take: text,
  paragraphs: list(paragraph),
}, { error: '请填写这副耳机的信息。' });
const section = z.object({
  heading: text,
  // 分区导语可以不填；后台留空时可能存成空字符串或 null。
  lead: z.string({ error: '请填写文字，或者留空。' }).trim().nullish(),
  items: list(item),
}, { error: '请填写这个分区的信息。' });
const page = z.object({
  title: text,
  introTitle: text,
  intro: text,
  sections: list(section),
}, { error: '请检查耳机页的数据格式。' });

const labels: Record<string, string> = {
  title: '页面标题', introTitle: '开篇小标题', intro: '开篇正文',
  sections: '分区', heading: '分区标题', lead: '分区导语', items: '耳机', name: '器材名',
  take: '一句话短评', paragraphs: '正文段落', kind: '段落类型', text: '段落内容',
};

function escapeText(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

// 开篇只保留颜文字的读屏标签及其中的实体，其他输入都按纯文字显示。
function renderIntro(value: string): string {
  const kaomoji = /(<span class="kaomoji" role="img" aria-label="[^"<>]+">[^<>]+<\/span>)/;
  return value.split(kaomoji).map((part, i) => i % 2 ? part : escapeText(part)).join('');
}

export function renderHeadphones(data: unknown) {
  const result = page.safeParse(data);
  if (!result.success) {
    const { path, message } = result.error.issues[0];
    const location = path.map((key) => typeof key === 'number'
      ? `（第 ${key + 1} 项）` : labels[String(key)]).join('');
    throw new Error(`耳机页「${location || '页面数据'}」${message}`);
  }

  // 沿用原页面标题的锚点写法，同名标题按出现顺序加后缀。
  const used = new Set<string>();
  function headingId(title: string) {
    const base = title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}_ -]/gu, '').replaceAll(' ', '-') || 'gear';
    let id = base;
    for (let i = 1; used.has(id); i++) id = `${base}-${i}`;
    used.add(id);
    return id;
  }

  const { title, introTitle, intro, sections } = result.data;
  const lines = [`<h2 id="${headingId(introTitle)}">${escapeText(introTitle)}</h2>`];
  for (const part of intro.split(/\r?\n\s*\n/)) {
    lines.push(`<p>${renderIntro(part)}</p>`);
  }
  for (const { heading, lead, items } of sections) {
    lines.push(`<h2 id="${headingId(heading)}">${escapeText(heading)}</h2>`);
    for (const part of (lead ?? '').split(/\r?\n\s*\n/)) {
      if (part.trim()) lines.push(`<p class="section-lead">${escapeText(part.trim())}</p>`);
    }
    for (const { name, take, paragraphs } of items) {
      lines.push(`<h3 id="${headingId(name + '：' + take)}"><span class="gear-name">${escapeText(name)}</span>`
        + '<span class="visually-hidden">：</span>'
        + `<span class="gear-take">${escapeText(take)}</span></h3>`);
      for (const { kind, text } of paragraphs) {
        const attrs = kind === 'caution' ? ' class="caution"' : '';
        lines.push(`<p${attrs}>${escapeText(text)}</p>`);
      }
    }
  }
  return { title, body: lines.join('\n') + '\n' };
}
