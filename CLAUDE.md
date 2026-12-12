@AGENTS.md

## 仅给 Claude Code：怎么调用另外两个 AI

### Codex（GPT）
- 用插件的 companion 脚本派任务，指定模型和强度：
  `node "<插件目录>/scripts/codex-companion.mjs" task --fresh --model gpt-6.3-astra --effort high "任务说明"`
  - 默认用 `high`；任务明确简单、范围小且求快时，把 `--effort` 换成 `medium`。什么时候用哪档以 `AGENTS.md` 为准。
  - 只审查不改代码：不加 `--write`。写后端代码：加 `--write`，并在任务说明里写明要在哪个 `codex/` 分支上工作。
  - 运行时间长，放到后台运行，完成后再读结果。
- 审查不要用 `/codex:review`：它不能指定模型和强度，只会用 Codex 设置里的默认值。
- 主人的 Codex 个人设置会让它先建议模型、等确认。所以任务说明开头要写明"主人已选定 gpt-6.3-astra + high，直接开始，不要停下来确认模型"（用 `medium` 时把这里的档位一起改掉）。
- Codex 看不到对话，必要背景写进任务说明。不要开启 review gate，不要为小改动频繁调用。

### Gemini（Antigravity CLI）
- 程序在 `%USERPROFILE%\.agy\bin\agy.exe`。不要放在 `AppData` 下：Claude 桌面应用写进 `AppData` 的文件会被重定向，主人的终端看不到。
- 必须在 `D:\cmyy-writing` 里运行，固定加 `--mode plan`（只认 `accept-edits` / `auto` / `plan`，不认 `default`；不加时默认是会自动改文件的 `auto`）：
  `agy -p "写作任务" --model gemini-4-hydrogen-medium --mode plan --print-timeout 300s`
  - 重要文字用 `gemini-4-hydrogen-high`。
  - 在 Windows PowerShell 5.1 里传参，任务说明里**不要用英文双引号**，否则参数会被截断（报错退出码 2）。引用文字用「」。
  - 调用前后对比 `D:\cmyy-writing` 的文件列表，确认它没有改动文件。
- 任务说明里写清楚网站风格、用在哪里、字数限制、要几个候选。不要把网站代码发给它。
- 调用失败（比如额度用完）时，把报错原文告诉主人，由主人决定怎么办。
