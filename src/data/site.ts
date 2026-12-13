/**
 * 网站内容集中放在这里。
 * 改栏目名、副标题、弹层里每一行的图标和文字，都只需要改这个文件。
 */
import type { IconName } from '../lib/pixelIcons';
// 弹层里通向文章的那几行，文字直接用文章自己的标题：在后台改了标题，首页入口跟着变
import { frontmatter as aboutPage } from './about.md';
import headphonesPage from './headphones.json';

export const site = {
  title: 'CMYY · 陈末忆雨',
  description: '陈末忆雨的个人网站：照片、兴趣和随手写的东西。',
  /** 左栏标识的三块图片（放在 public/images/brand/） */
  brand: {
    mark: { src: '/images/brand/cmyy.webp', alt: 'CMYY', width: 659, height: 321 },
    words: { src: '/images/brand/words.webp', alt: 'silent afterglow raindrop', width: 352, height: 261 },
    name: { src: '/images/brand/zh.webp', alt: '陈末忆雨展示页', width: 452, height: 68 },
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
      // 文字 = 关于页标题。想让入口和标题不一样时，把 aboutPage.title 换成要显示的文字（加引号）
      { icon: 'avatar', text: aboutPage.title, href: '/about/' },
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
    rows: [emptyRow('page'), emptyRow('page'), emptyRow('page')],
  },
  {
    id: 'interests',
    name: 'Interests',
    zh: '我的兴趣',
    subtitle: '',
    open: true,
    rows: [
      // 文字 = 耳机页标题（同上，也可以换成单独的文字）
      { icon: 'headphones', text: headphonesPage.title, href: '/interests/headphones/' },
      emptyRow('camera'),
      emptyRow('gamepad'),
    ],
  },
  tbc('tbc-4'),
  tbc('tbc-5'),
  tbc('tbc-6'),
];
