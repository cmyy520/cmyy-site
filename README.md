# CMYY · 陈末忆雨的个人网站

> silent afterglow raindrop

一个放照片、兴趣和随手写写的个人网站。像素风，灰黑为主色，橘色作为点缀。

**当前进度：** 已有首页、关于页、耳机页、博客（列表和文章页）、404 页和本地内容后台。相册待制作。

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

## 内容后台怎么用

1. 在网站文件夹里运行 `npm run dev`，保持终端开着。用 Chrome 或 Edge 打开 `http://localhost:4321/admin/`。如果终端显示了不同端口，就在那个地址后面加 `/admin/`。
2. 点「使用本地仓库」（`Work with Local Repository`），选择整个 `cmyy-site` 文件夹（里面有 `package.json`），并允许浏览器读写。如果界面是英文，连接后从右上角头像打开「用户设置」，在语言里选「简体中文」。
3. 在「博客文章」里点「新建」，填写标题、日期、摘要和正文。封面图可以留空，需要插图时可在正文工具栏选图。修改已有文章时，直接点开对应的文章。
4. 想先存草稿时，打开「草稿」开关，再点编辑器的保存按钮。保存会把文章写到电脑上。草稿不会出现在博客列表、文章页、首页弹层和订阅源里。草稿里上传的图片也不会随正式网站发布：每次 `npm run build` 结束时会检查，只有被公开页面用到的图片才会放进 `dist/`，终端里会显示「草稿图片检查：保留 N 张，未发布 M 张」。原图一直留在 `public/images/blog/`，文章公开后下次构建自动发布。
5. 想改个人介绍时，打开「关于页」，改完保存。正文编辑框会显示 Markdown 原文，其中颜文字外面的 `<span …>` 和 `</span>` 用于读屏，请保留。保存后打开网站的 `/about/` 看效果。博客文章公开后，打开网站的 `/blog/` 看列表，每篇文章的地址是 `/blog/<文件名>/`。首页 Blog 弹层第 2、3 行会自动显示最新两篇公开文章。
6. 想改耳机页时，打开「耳机页」，按表格填写：页面标题、开篇小标题和开篇正文，下面是若干分区（头戴式、入耳式），每个分区里是若干副耳机。每副耳机分别填「器材名」「一句话短评」和「正文」，不用再写井号和冒号。
   - 正文一段一段添加。要插入带橘线和 NOTE 的提醒框，就新增一段，把「段落类型」选成「提醒框」，再拖到想放的位置。
   - 正文是纯文字，不支持加粗、链接。开篇正文段落之间空一行；里面颜文字外面的 `<span …>` 和 `</span>` 用于读屏，请保留。
   - 必填项漏填时，网站生成会报中文错误，指出是哪个分区、第几副耳机的哪一项。
   - 改了耳机页标题，首页 Interests 弹层里的入口文字会自动跟着变（关于页同理）。
   - 保存后打开网站的 `/interests/headphones/` 看效果。

后台目前只编辑电脑上的文件，线上登录要等部署阶段再配置。

## 改内容去哪里

| 想改的东西 | 文件 |
|---|---|
| 栏目名、副标题、弹层里三行的图标和文字 | `src/data/site.ts`（栏目名用英文字母、数字会画成像素字；含中文等其他字时自动改用普通文字。通向文章的行写 `page: 'about'` 等、`text` 留空，就自动显示文章标题） |
| 关于页正文 | `src/data/about.md`（也可以在后台改） |
| 耳机页内容 | `src/data/headphones.json`（建议在后台改） |
| 弹层里的像素图标 | `src/lib/pixelIcons.ts` |
| 左栏标识 | CMYY 像素大字和倒影在 `src/lib/pixelLogo.ts`；英文、中文文字在 `src/data/site.ts` 的 `brand`（改了中文要运行 `npm run fonts`）；颜色和大小在 `src/styles/home.css` |
| 首页的颜色、大小、动画 | `src/styles/home.css` |
| 全站颜色和字体 | `src/styles/global.css` |
| 分享预览图（链接发出去时显示的图） | `src/lib/shareCard.ts`（构建时自动生成 `/og.png`）；网站正式地址在 `astro.config.mjs` 的 `site` |

像素字体只包含网页里用到的字符。如果新加了像素字体显示的文字，需要运行 `npm run fonts` 重新生成。英文标题字 Archivo 也是精简版（`scripts/subset-title-font.mjs`，只含基本英文字符），平时不用管。

文章页的正文宋体在 `npm run build` 时自动按页面上的字裁剪（`scripts/article-font.mjs`），写新文章不用手动处理。新的文章类页面在 `<BaseLayout>` 里加一行 `<link slot="head" rel="stylesheet" href="/fonts/article-serif.css" />`。

## 目录

```
src/
  pages/index.astro          首页
  pages/blog/                博客列表（index.astro）和文章页（[...id].astro）
  pages/404.astro            找不到页面
  components/                首页的三个部分：左栏标识、长条、弹层
  data/site.ts               网站内容
  lib/                       像素图标、像素标识、像素字母、弹层标题等的处理
  styles/                    样式
public/                      图片、字体等原样发布的文件
scripts/                     字体子集、后台、草稿图片等构建脚本
fonts-src/                   像素字体原文件和授权（npm run fonts 从这里裁剪）
docs/                        设计交接说明和首页草稿
```

## 设计说明

设计决定和开发约定都写在 [`docs/HANDOFF.md`](docs/HANDOFF.md)，视觉标准是 `docs/draft/homepage-draft-v10.html`。
