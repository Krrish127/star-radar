# ✦ Star Radar · GitHub 新项目追踪器

每天从 GitHub 公开仓库中筛选最近 7 个 UTC 自然日内创建且超过 5 Star 的项目，按 Star 总数取前 30 名。可以按语言、关键词和昨日净增筛选，展开单个仓库的 Star 走势，或导出当前列表为 JSON。

**[打开在线榜单 ↗](https://krrish127.github.io/star-radar/)**　或下载 [index.html](index.html) 并在浏览器中打开。页面内含最近 30 份快照，无需服务器或第三方脚本。试试搜索仓库名称，点击「查看走势」，然后用日期菜单回看往期榜单。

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

[每日工作流](.github/workflows/daily.yml) 计划在北京时间每天 08:17 执行，实际时间可能延迟。它在默认分支运行测试，获取榜单并提交 history 和 index.html 的变化。需要允许 GitHub Actions 运行且允许工作流写入默认分支。也可以在 Actions → Refresh Star Radar → Run workflow 手动运行。采集成功后，同一次工作流会把 index.html 发布到 GitHub Pages。刷新在线榜单即可查看，本机旧副本不会自动同步。推送 index.html 或更改每日工作流也会触发部署，不重复采集。

如果你 Fork 这个项目，请先在 Settings → Pages 选择 GitHub Actions 作为发布源，再手动运行一次工作流。

[测试工作流](.github/workflows/tests.yml) 在推送和拉取请求时只读运行，检查单元测试及离线重建结果。GitHub 匿名搜索遇到限流时，稍后再试即可。

## 可选中文摘要

[notes.json](notes.json) 存放以仓库全名为键的中文说明，首批 30 个项目已配有简介。新项目默认显示原文。若已安装并启动 Ollama，执行 `python3 tracker.py --offline --ollama 模型名`，将模型名换成本机已安装的名称。只有缺少摘要的公开仓库名称和简介会发送给本机模型。请核对模型输出后再分享。每日云端任务默认不调用 AI。
