# CMYY 个人网站：给 AI 助手的项目说明

这份文件给在本项目里工作的 AI 助手（Claude Code、Codex）读。Claude Code 通过 `CLAUDE.md` 引入本文件，两边读到的是同一份内容。

## 项目是什么

陈末忆雨的个人网站，用来放照片、兴趣和博客。像素风，灰黑为主色，橘色点缀。用 Astro 生成静态网站，开发环境是 Windows。

## 开始工作前先读

| 文件 | 内容 |
|---|---|
| `docs/HANDOFF.md` | 设计决定、开发约定、**当前进度（第 7 节）**。这是项目的唯一权威说明 |
| `docs/draft/homepage-draft-v10.html` | 首页视觉验收标准，浏览器直接打开 |
| `README.md` | 怎么运行、改内容去哪个文件 |

## 和主人协作的规则

- 主人不懂前端。需要他决定的事，用普通中文解释。
- 主人提出修改时，先用自己的话复述理解，等他说"可以开始做了"再动手。
- 按阶段交付。每个阶段说清楚：完成了什么、怎么启动查看、实际做了哪些验证和结果、已知问题和未完成部分。
- 不要自行购买服务或公开部署。没接后台之前，不要把模拟上传、模拟登录说成已完成。
- 提交（commit）和推送（push）前先问主人。

## 两个 AI 的分工

- **Claude Code**：主开发。负责和主人沟通、制定计划、写代码、更新进度。
- **Codex**：由 Claude Code 通过 Codex 插件调用（`/codex:review`、`/codex:rescue` 等）。负责独立代码审查、排查疑难问题、验证技术方案。
  - 做审查时只报告问题和理由，除非任务明确要求，否则不要直接改代码。
  - Codex 看不到 Claude 和主人的对话，需要的背景以本文件、`docs/HANDOFF.md` 和任务说明为准。

## 进度记录

- 项目进度只记在 `docs/HANDOFF.md` 第 7 节，不要在别处另开进度文件。
- 每完成一个阶段，更新第 7 节的"已完成""待办 / 已知问题""下一步建议"，并注明日期。
- 设计上的新决定（主人确认过的）写进 `docs/HANDOFF.md` 对应章节。

## 技术约定

- Astro 静态站。网站内容集中在 `src/data/site.ts`，样式在 `src/styles/`。
- 不要为了用 Python 而引入 Python，不要一开始自建复杂后台。后台倾向"Git 内容 + Sveltia CMS / Decap CMS"，等前端确认后再定。
- 字体都是 OFL 授权并自托管。新增像素字体显示的文字后，运行 `npm run fonts` 重新生成子集。
- 支持 `prefers-reduced-motion`，弹层和长条保持键盘可用（详见 `docs/HANDOFF.md` 第 5 节）。

## 常用命令

```bash
npm install      # 安装依赖
npm run dev      # 本地预览
npm run build    # 生成正式网站到 dist/
npm run fonts    # 重新生成像素字体子集
```

## Git

- 主分支 `main`，远程仓库在 GitHub（`origin`）。
- 改动在新分支上做，主人同意后再合并。
