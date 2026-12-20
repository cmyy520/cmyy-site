/**
 * 首页弹层里通向文章的入口，文字直接用文章自己的标题：在后台改了标题，首页入口跟着变。
 * 放在这里而不是 src/data/site.ts：site.ts 还会被 npm run fonts 的脚本直接读取，
 * 那里认不得 .md / .json 导入，所以 site.ts 只写"这一行对应哪篇文章"（page: 'about'）。
 */
import { frontmatter as aboutPage } from '../data/about.md';
import headphonesPage from '../data/headphones.json';
import gamesPage from '../data/games.json';

const titles = {
  about: aboutPage.title as unknown,
  headphones: headphonesPage.title as unknown,
  games: gamesPage.title as unknown,
};
/** 标题没填（或只有空格）时显示的文字，免得入口变成空白 */
const fallback: Record<PageId, string> = {
  about: '关于我',
  headphones: '我的耳机',
  games: '我的游戏',
};

export type PageId = keyof typeof titles;

export function pageTitle(id: PageId): string {
  const title = titles[id];
  return (typeof title === 'string' && title.trim()) || fallback[id];
}
