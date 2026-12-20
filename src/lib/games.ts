/**
 * 游戏页：把 src/data/games.json 校验后拼成文章正文。
 * 结构：页面标题 / 开篇段落 / 若干款游戏 → 每款 游戏名、一句话短评、正文段落。
 * 漏填时构建报中文错误，例如 游戏页「游戏（第 2 项）一句话短评」请填写文字。
 */
import { z } from 'astro/zod';
import { createHeadingIds, escapeText, issueLocation, listOf, requiredText } from './essayData';

const game = z.object({
  name: requiredText,
  take: requiredText,
  paragraphs: listOf(requiredText),
}, { error: '请填写这款游戏的信息。' });
const page = z.object({
  title: requiredText,
  intro: listOf(requiredText),
  games: listOf(game),
}, { error: '请检查游戏页的数据格式。' });

const labels: Record<string, string> = {
  title: '页面标题', intro: '开篇段落', games: '游戏',
  name: '游戏名', take: '一句话短评', paragraphs: '正文段落',
};

export function renderGames(data: unknown) {
  const result = page.safeParse(data);
  if (!result.success) {
    const { path, message } = result.error.issues[0];
    throw new Error(`游戏页「${issueLocation(path, labels) || '页面数据'}」${message}`);
  }

  const headingId = createHeadingIds('game');
  const { title, intro, games } = result.data;
  const lines = intro.map((text) => `<p>${escapeText(text)}</p>`);
  for (const { name, take, paragraphs } of games) {
    // 大字游戏名 + 小字短评；中间藏一个冒号，读屏连起来念成一句
    lines.push(`<h2 id="${headingId(name)}"><span class="game-name">${escapeText(name)}</span>`
      + '<span class="visually-hidden">：</span>'
      + `<span class="game-take">${escapeText(take)}</span></h2>`);
    for (const text of paragraphs) lines.push(`<p>${escapeText(text)}</p>`);
  }
  return { title, body: lines.join('\n') + '\n' };
}
