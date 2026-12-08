# CMYY · 陈末忆雨的个人网站

> silent afterglow raindrop

一个放照片、兴趣和随手写写的个人网站。像素风，灰黑为主色，橘色作为点缀。

**当前进度：** 第一阶段，只完成了首页（6 个栏目入口和栏目弹层）。相册、博客、关于页和管理后台还没做。

## 技术

- [Astro](https://astro.build/)：生成静态网站
- 字体：Fusion Pixel（像素字）、Archivo，均为 OFL 开源授权；首页数字是构建时生成的像素书法 SVG（`src/lib/brushDigits.ts`）

## 在自己电脑上运行

需要先安装 [Node.js](https://nodejs.org/)（LTS 版本）。

```bash
npm install        # 第一次运行前安装依赖
npm run dev        # 启动本地预览，浏览器打开终端里显示的地址
npm run build      # 生成正式网站文件到 dist/
```

如果 `npm install` 很慢，可以先切换到国内镜像：

```bash
npm config set registry https://registry.npmmirror.com
```

## 改内容去哪里

| 想改的东西 | 文件 |
|---|---|
| 栏目名、副标题、弹层里三行的图标和文字 | `src/data/site.ts` |
| 弹层里的像素图标 | `src/lib/pixelIcons.ts` |
| 左栏的三块标识图片 | `public/images/brand/` |
| 首页的颜色、大小、动画 | `src/styles/home.css` |
| 全站颜色和字体 | `src/styles/global.css` |

像素字体只包含网页里用到的字符。如果新加了像素字体显示的文字，需要运行 `npm run fonts` 重新生成。

## 目录

```
src/
  pages/index.astro          首页
  components/                首页的三个部分：左栏标识、长条、弹层
  data/site.ts               网站内容
  lib/                       像素图标、弹层标题的处理
  styles/                    样式
public/                      图片、字体等原样发布的文件
scripts/                     生成像素字体子集的脚本
docs/                        设计交接说明和首页草稿
```

## 设计说明

设计决定和开发约定都写在 [`docs/HANDOFF.md`](docs/HANDOFF.md)，视觉标准是 `docs/draft/homepage-draft-v10.html`。
