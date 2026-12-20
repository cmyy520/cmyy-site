/**
 * 耳机页、游戏页这类「数据文件 → 文章」页面共用的小工具：
 * 必填文字的校验规则、按纯文字转义、标题锚点、把校验出错的位置翻成中文。
 */
import { z } from 'astro/zod';

const required = '请填写文字，不能只填空格。';
/** 必填文字：去掉首尾空格后不能为空 */
export const requiredText = z.string({ error: required }).trim().min(1, required);

/** 至少要有一项的列表 */
export function listOf<T extends z.ZodType>(schema: T) {
  const message = '请至少添加一项。';
  return z.array(schema, { error: message }).min(1, message);
}

/** 正文一律按纯文字输出，不让数据里的 < > & 变成网页代码 */
export function escapeText(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

/**
 * 标题锚点：沿用耳机页原来的写法（去掉标点、空格换成短横线），同名标题按出现顺序加后缀。
 * 每渲染一个页面新建一次，免得不同页面的锚点互相影响。
 */
export function createHeadingIds(fallback: string) {
  const used = new Set<string>();
  return (title: string) => {
    const base = title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}_ -]/gu, '').replaceAll(' ', '-') || fallback;
    let id = base;
    for (let i = 1; used.has(id); i++) id = `${base}-${i}`;
    used.add(id);
    return id;
  };
}

/** 把校验出错的位置写成中文，例如「分区（第 1 项）耳机（第 2 项）器材名」 */
export function issueLocation(path: readonly PropertyKey[], labels: Record<string, string>): string {
  return path.map((key) => typeof key === 'number'
    ? `（第 ${key + 1} 项）` : labels[String(key)]).join('');
}
