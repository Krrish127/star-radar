# ✦ Star Radar · GitHub 新项目追踪器

每天从 GitHub 公开仓库中筛选最近 7 个 UTC 自然日内创建且超过 5 Star 的项目，按 Star 总数取前 30 名。可以按语言、关键词和昨日净增筛选，展开单个仓库的 Star 走势，或导出当前列表为 JSON。

**[打开在线榜单 ↗](https://krrish127.github.io/star-radar/)**　或下载 [index.html](index.html) 并在浏览器中打开。页面内含最近 30 份快照，无需服务器或第三方脚本。试试搜索仓库名称，点击「走势」，然后用日期菜单回看往期榜单。

## 在本机更新

需要 Python 3.9+ 和 curl。macOS 可双击「更新榜单.command」，或在 macOS / Linux 的项目目录运行以下命令。

```sh
python3 tracker.py             # 请求 GitHub 并生成页面
python3 tracker.py --offline   # 只用本地历史重建页面
python3 -m unittest -v         # 离线测试
```

如果想改界面，编辑 [template.html](template.html) 并离线重建。每次更新都会重新生成 index.html。修改 [tracker.py](tracker.py) 的 fetch 查询可以调整入榜条件，例如在查询中添加 `language:Python`。建议为新的筛选条件单独保存历史。

## 如何读懂增长数据

- [GitHub Search API](https://docs.github.com/en/rest/search/search#search-repositories) 提供仓库资料。这里按新建日期和总 Star 选取项目，与 GitHub Trending 的排序不同。热度不代表质量，请自行核实项目功能和安全性。
- [history](history/) 按北京时间保存每日快照，同一天重复采集只保留最后一份。网页显示最近 30 份，原始历史继续保留。
- 昨日净增按仓库 ID 匹配，等于当日快照的 Star 数减去前一天的 Star 数，采集间隔不一定恰好 24 小时。缺记录时显示「—」，不会用零代替。
- 只记录入榜时的数字。超出七天窗口或跌出前 30 名后不再采集该项目。走势按日历时间绘制，缺失日期不连线。

## 自动更新与测试

[每日工作流](.github/workflows/daily.yml) 计划在北京时间每天 08:17 执行，实际时间可能延迟。它在默认分支运行测试，获取榜单并提交 history、news.json 和 index.html 的变化。需要允许 GitHub Actions 运行且允许工作流写入默认分支。也可以在 Actions → Refresh Star Radar → Run workflow 手动运行。采集成功后，同一次工作流会把 index.html 发布到 GitHub Pages。刷新在线榜单即可查看，本机旧副本不会自动同步。推送 index.html 或更改每日工作流也会触发部署，不重复采集。

如果你 Fork 这个项目，请先在 Settings → Pages 选择 GitHub Actions 作为发布源，再手动运行一次工作流。

[测试工作流](.github/workflows/tests.yml) 在推送和拉取请求时只读运行，检查单元测试及离线重建结果。GitHub 匿名搜索遇到限流时，稍后再试即可。

## 可选中文摘要

[notes.json](notes.json) 存放以仓库全名为键的中文说明，首批 30 个项目已配有简介。新项目默认显示原文。若已安装并启动 Ollama，执行 `python3 tracker.py --offline --ollama 模型名`，将模型名换成本机已安装的名称。只有缺少摘要的公开仓库名称和简介会发送给本机模型。请核对模型输出后再分享。每日云端任务默认不调用 AI。

## 根据 README 生成解读

榜单中有解读的仓库可展开「AI 解读」，并点击链接核对原文。首批 4 条依据对应 README 整理。解读是生成时的资料摘要，可能过时。它们存放在 [insights.json](insights.json)，按 GitHub 仓库 ID 缓存，已有条目不会重复生成。

如需扩充，启动本机 Ollama 并使用已安装的模型。用实际模型名替换下面的 MODEL。

```sh
python3 tracker.py --offline --readme-model MODEL --limit 5
```

此处 --offline 只跳过榜单抓取。脚本仍会向 GitHub 请求最多 5 个未缓存项目的公开 README，将每份开头最多 6000 个字符交给本机模型。没有 README 或遇到限流时保留现有内容。只读取文本，不执行仓库代码。请核对结果，修改 insights.json 后运行 `python3 tracker.py --offline`，再一起提交 insights.json 和 index.html。定时工作流会沿用这些解读，不会启动模型。

## 浏览和收藏

- **发现项目** 支持列表、卡片、主题分类和深浅配色。按 `/` 聚焦搜索，按名称、用途或解读内容筛选。导出按钮仅下载当前筛选结果。移动端统一使用卡片。
- **我的收藏** 用浏览器 localStorage 保存仓库 ID 和最近一次看到的记录，无需登录。每次打开网站，若近 30 份快照里仍有该仓库，会更新本机记录。离榜后只展示最后观测值。不同浏览器或离线副本之间不自动同步，清除站点数据会删除收藏。
- **AI 解读** 汇总所选日期有 README 解读的仓库。**AI 资讯** 独立展示 OpenAI、Google AI、GitHub 官方 RSS 的标题、来源、日期和链接。每个来源保留最多 8 条，获取失败时沿用上次结果。中文标题由 headlines.json 按链接匹配，未翻译的新消息显示原题。发布时间按北京时间显示。

## 开发

修改 template.html、style.css、app.js 或 chart.js 后运行 `python3 tracker.py --offline`。生成器将样式、脚本、项目数据和资讯内嵌到一个 HTML 文件中。提交源文件时请一并提交更新后的 index.html。主题分类规则在 app.js 的 rules 中。新闻来源及允许的域名在 news.py 的 FEEDS 中。更新新闻时无需 AI 密钥。
