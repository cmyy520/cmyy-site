/**
 * 网站内容集中放在这里。
 * 改栏目名、副标题、弹层里每一行的图标和文字，都只需要改这个文件。
 */
import type { IconName } from '../lib/pixelIcons';

export const site = {
  title: 'CMYY · 陈末忆雨',
  description: '陈末忆雨的个人网站：照片、兴趣和随手写的东西。',
  /** 左栏标识的三块图片（放在 public/images/brand/） */
  brand: {
    mark: { src: '/images/brand/cmyy.webp', alt: 'CMYY', width: 659, height: 321 },
    words: { src: '/images/brand/words.webp', alt: 'silent afterglow raindrop', width: 352, height: 261 },
    name: { src: '/images/brand/zh.webp', alt: '陈末忆雨展示页', width: 452, height: 68 },
  },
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
  {
    id: 'interests',
    name: 'Interests',
    zh: '我的兴趣',
    subtitle: '',
    open: true,
    rows: [emptyRow('headphones'), emptyRow('camera'), emptyRow('gamepad')],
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
    id: 'about',
    name: 'About me',
    zh: '关于我',
    subtitle: '',
    open: true,
    rows: [
      { icon: 'avatar', text: '为何陈末忆雨？', href: '/about/' },
      emptyRow('avatar'),
      emptyRow('avatar'),
    ],
  },
  tbc('tbc-4'),
  tbc('tbc-5'),
  tbc('tbc-6'),
];
