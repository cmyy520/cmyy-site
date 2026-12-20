/**
 * 网站内容集中放在这里。
 * 改栏目名、副标题、弹层里每一行的图标和文字，都只需要改这个文件。
 */
import type { IconName } from '../lib/pixelIcons';
import type { PageId } from '../lib/pageTitles';

export const site = {
  title: 'CMYY · 陈末忆雨',
  description: '陈末忆雨的个人网站：照片、兴趣和随手写的东西。',
  /** 左栏标识：英文每个单词一行，中文使用像素字体子集 */
  brand: {
    words: ['silent', 'afterglow', 'raindrop'],
    name: '陈末忆雨展示页',
  },
  /**
   * 首页左栏底部的短诗：每段一组，每行一个字符串，句中用全角空格「　」。
   * 改了字以后运行 npm run fonts，重新生成诗专用的宋体子集，否则新字会退回系统字体。
   */
  poem: [
    ['雨停了　积水里还映着一点晚霞', '很浅　却迟迟不肯散去'],
    ['我把喜欢的事　写过的字', '都放在这里'],
    ['挑一份　随便看看', '不必急　慢慢翻'],
  ],
};

export interface DialogRow {
  icon: IconName;
  /** 这一行显示的文字，暂时留空 */
  text: string;
  /** 点击箭头要去的地址，暂时没有；为 null 时箭头不可用 */
  href: string | null;
  /**
   * 这一行通向站内哪篇文章（'about' 关于页 / 'headphones' 耳机页 / 'games' 游戏页）。
   * text 留空时自动显示那篇文章的标题，后台改了标题这里跟着变；text 写了字就用 text。
   */
  page?: PageId;
  /**
   * 这一行自动显示第几新的公开博客文章（1 = 最新一篇），文字和链接都跟着文章走。
   * 公开文章不够这么多篇时，这一行留空。
   */
  latest?: number;
}

export interface Column {
  /** 网址里用的英文标识 */
  id: string;
  /** 首页长条和弹层大标题用的英文名 */
  name: string;
  /** 中文名，读屏软件会读出来 */
  zh?: string;
  /** 栏目副标题，暂时留空 */
  subtitle: string;
  /** 是否已开放；未开放的显示为灰色长条 */
  open: boolean;
  /** 弹层里的三行 */
  rows: [DialogRow, DialogRow, DialogRow];
}

const emptyRow = (icon: IconName): DialogRow => ({ icon, text: '', href: null });
const tbc = (id: string): Column => ({
  id,
  name: 'To be continued',
  subtitle: '',
  open: false,
  rows: [emptyRow('dots'), emptyRow('dots'), emptyRow('dots')],
});

export const columns: Column[] = [
  // 顺序就是首页长条的顺序，数字 1、2、3 跟着位置走（2026-12-09 主人把 About me 调到第 1、Interests 调到第 3）
  {
    id: 'about',
    name: 'About me',
    zh: '关于我',
    subtitle: '',
    open: true,
    rows: [
      // text 留空 = 显示关于页的标题；想让入口文字和标题不一样，就在 text 里写上
      { icon: 'avatar', text: '', page: 'about', href: '/about/' },
      emptyRow('avatar'),
      emptyRow('avatar'),
    ],
  },
  {
    id: 'blog',
    name: 'Blog',
    zh: '博客',
    subtitle: '',
    open: true,
    rows: [
      { icon: 'page', text: '全部文章', href: '/blog/' },
      // 第 2、3 行自动显示最新的两篇公开文章（草稿不算）
      { icon: 'page', text: '', href: null, latest: 1 },
      { icon: 'page', text: '', href: null, latest: 2 },
    ],
  },
  {
    id: 'interests',
    name: 'Interests',
    zh: '我的兴趣',
    subtitle: '',
    open: true,
    rows: [
      // text 留空 = 显示耳机页、游戏页的标题（同上）
      { icon: 'headphones', text: '', page: 'headphones', href: '/interests/headphones/' },
      emptyRow('camera'),
      { icon: 'gamepad', text: '', page: 'games', href: '/interests/games/' },
    ],
  },
  tbc('tbc-4'),
  tbc('tbc-5'),
  tbc('tbc-6'),
];
