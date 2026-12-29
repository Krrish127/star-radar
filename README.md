<img src="docs/radar.svg" width="60" alt="Star Radar">

# Star Radar · GitHub 新项目追踪器

**今天哪些新项目涨得快？** 先看净增，再切换到增长率。点开一个项目，查看每次采集的 Star 数、仓库用途和许可证，或选两三个项目并排比较。

[打开榜单](https://krrish127.github.io/star-radar/) · [开发资源](https://krrish127.github.io/star-radar/#coding) · [行业组件库](https://krrish127.github.io/star-radar/#coding/components) · [飙升榜](https://krrish127.github.io/star-radar/#growth) · [AI 周报](https://krrish127.github.io/star-radar/#news) · [English](README.en.md) · [版本记录](CHANGELOG.md)

[![Star Radar 飙升榜，展示同一时段前三名的净增、增幅和走势](docs/growth.png)](https://krrish127.github.io/star-radar/#growth)

| 想了解什么 | 从这里开始 |
| --- | --- |
| 哪些项目最受关注 | [发现项目](https://krrish127.github.io/star-radar/#explore) 按 Star 排列最近 7 个 UTC 自然日创建、超过 5 Star 的前 30 个公开仓库 |
| 哪些项目增长最快 | [飙升榜](https://krrish127.github.io/star-radar/#growth) 合并热门与新秀样本，支持按区间净增、增长率排序 |
| 有什么小项目适合练手 | [新秀推荐](https://krrish127.github.io/star-radar/#picks) 按兴趣筛选 10–499 Star 的项目，在本机记录学习进度 |
| 这一周 AI 有哪些变化 | [AI 资讯](https://krrish127.github.io/star-radar/#news) 汇集 8 个来源，每周精选最多 5 篇 |

下载 [index.html](index.html) 即可离线浏览最近 30 份快照。无需登录，收藏和笔记只保存在浏览器。

## [开发资源](https://krrish127.github.io/star-radar/#coding)

### 从业务需求开始

[行业系统](https://krrish127.github.io/star-radar/#coding/industry) 收录 14 个方向、28 个系统案例。试试搜索「调拨」「课次」「签收」或「报销」。点击「导出全部案例」可将全部需求和独立验收用例保存为 Markdown。选择一个案例可复制开发需求、比较两种参考方案，也可以导出带验收用例的 Markdown 清单。页面不会执行生成任务，也不会将需求发送到外部模型。

| 方向 | 示例 | 需要验证的行为 |
| --- | --- | --- |
| 生产制造 | [生产工单与物料管理](https://krrish127.github.io/star-radar/#coding/production) | 报工重试不会重复入库 |
| 教育培训 | [教务排课与考勤](https://krrish127.github.io/star-radar/#coding/attendance) | 教师时段冲突可拦截，调课后历史记录可查 |
| 零售电商 | [门店进销存与调拨](https://krrish127.github.io/star-radar/#coding/stores) | 在途差额单独核对，不重复计入可售库存 |

[systems.txt](systems.txt) 维护示例需求和每种方案的调研重点。各案例默认先列两个业务参考，再列配套工具，最后列按行业主题匹配的自动候选。重点说明是建议研究的方向，示例需求和验收用例没有在候选仓库中实际运行。请用模拟数据测试，接入时单独评估各项目的许可、依赖、服务费用和权限。

[近 7 天新增](https://krrish127.github.io/star-radar/#coding/weekly) 按最近采集日及前 6 个北京时间自然日汇总。初始 80 个仓库作为基线，之后按仓库 ID 记录首次收录，项目改名、重复入选和重新推送都不重复计数。项目离开当日样本后，周报保留本周最后一次记录，直至首次收录日期移出窗口。可按来源筛选并导出周报。

### 按功能查找行业组件

[行业组件库](https://krrish127.github.io/star-radar/#coding/components) 将 63 项功能分成 11 组。每项提供 2 至 3 个候选、适用技术栈、接入建议和可重现的验收案例。覆盖排期、审批、表格、报表、单据、签署、标签、扫码、现场作业、地图、设备、信息交换、协作与后台集成等场景。组件包括前端库、SDK、服务端引擎和可自托管应用。

- 从 [仓库收发](https://krrish127.github.io/star-radar/#coding/components/warehouse) 进入，搜索「条码打印」，对比编码选项，再试一次前导零回读。也可以从[生产工单](https://krrish127.github.io/star-radar/#coding/components/production)查看排期、报工与物料管理组件。
- 按系统、功能组、技术栈、许可证和关键词组合筛选。技术栈按人工标注匹配，仓库主语言可能不同。可只看本机收藏。导出选型清单只含当前匹配项，不含私人笔记。复制开发需求只会生成文字，不会启动助手或安装仓库代码。
- [components.txt](components.txt) 维护功能和系统的映射。复用原跟踪名单内的仓库，新增组件分四组轮换更新 GitHub 星标、许可标识和推送日期，缺失或过期记录优先补查。栏目复用原有采集任务，不新增定时器、外部模型或开发资源搜索请求。归档或不可用的组件可能暂时缺席，采集失败时沿用上次记录。
- 推荐说明和验收用例由目录维护，不是实测结果。许可证筛选仅按 GitHub 返回的仓库标识匹配。请另行核对版本、插件、部署环境、地图数据、硬件和服务费用。

### 试跑一个组件

打开 [ExcelJS 接入指南](https://krrish127.github.io/star-radar/#coding/components/guide/27786663)，在空目录按步骤导出订单，再打开 Excel 文件核对编号前面的零。也可以在组件库搜索包名或接口名，勾选「仅看已试跑」，按系统导出 Markdown 指南，或分享单个组件的链接。

[接入指南](guides.txt) 覆盖 137 个候选。62 个基础示例记录了试跑环境和直接依赖版本，其余标明未实跑。部分示例需要已有项目、设备或自托管服务。请使用测试数据，按业务验收用例另行验证。试跑记录不代表完整业务流程已通过。

指南随代码维护。[构建脚本](guides.py) 对比环境类型、依赖和示例代码与[试跑记录](guide_checks.json)的指纹，内容变更后自动取消试跑标记。日常采集更新仓库信息，网站只展示代码文本，无需安装示例依赖，也不调用 Codex 或付费模型。

### 从技术任务开始

按开发任务调研 SDK、Skill、MCP 服务、框架与工具。比如在「Skill」里选择「测试与评估」，搜索 `webapp-testing`，可以直接查看对应的 `SKILL.md`。一个技能库可能匹配多个开发环节，数量按仓库统计。导出调研清单会将筛选结果、来源、建议验证任务和评估项写入 Markdown，每个技能库最多附上 5 个匹配文件。笔记保存在本机，不会写入调研清单。

- **持续跟踪**　[resources.txt](resources.txt) 维护环节、验证任务和重点仓库，不限创建日期。自动读取 GitHub 公开元数据。
- **自动发现**　[coding.py](coding.py) 每天搜索 AI SDK、编程助手、Agent Skills 和 MCP 服务，通用开发主题分 4 组轮换。另每天轮换 2 个行业主题，7 天覆盖 14 个方向，每次采集共发起至多 10 次开发资源搜索。每个主题从近 90 天推送过、有至少 20 星的公开非归档非派生项目中取最近更新的 30 个样本，要求能识别许可证、有开发相关描述，优先保留较新项目，每个主题至多 3 个。动态结果会变化，值得跟进的项目可加入收藏。
- **如何判断**　分类来自人工标注和关键词，只有 Skill 类型会额外核对仓库文件树，每库最多展示 400 个常规技能文件。文件存在无法证明兼容性、安全性或使用许可。请检查原仓库和各子目录授权，在隔离测试环境用模拟数据验证。推送日期按 UTC 显示，表示仓库发生过推送。
- **刷新**　随每日采集在 GitHub Actions 中运行，使用内置令牌。个别查询失败时保留上次的采集日期，自动候选最多沿用 7 天。整体失败沿用旧快照。本机如需刷新，可在已登录 GitHub CLI 的环境依次执行 `python3 coding.py` 和 `python3 tracker.py --offline`。仅浏览不需要令牌。

## 数据流

```mermaid
flowchart LR
    GH[GitHub 公开仓库] --> P[每日采集]
    RSS[公告、媒体和论文] --> P
    P --> J[JSON 快照]
    J --> T[可选的 CPU 翻译]
    T --> C[译文缓存]
    C --> B[生成单页]
    J --> B
    B --> W[GitHub Pages]
    W --> L[浏览器本地筛选和收藏]
```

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
- [history](history/) 按北京时间保存每日快照，每个日期以最后一次采集为准。若当天多次采集，另存首个时点与最近 10 个较早时点的 Star 数。网页显示最近 30 份，原始历史继续保留。
- 昨日净增按仓库 ID 匹配，等于当日快照的 Star 数减去前一天的 Star 数，采集间隔不一定恰好 24 小时。缺记录时显示「—」，不会用零代替。
- 飙升榜按所选日期与前一天或三天前的实际记录比较。当天有多次采集时也可比较日内首末两次。只有两个时点都出现且净增为正的项目参与排名。增长率等于净增除以起始 Star 数，起始值为零时不计算。小项目更容易出现高增长率。
- 只记录热门榜和新秀样本内的项目。趋势图按实际时间绘制，选中日期会展开日内采样，缺失日期不连线。首日的日内记录来自仓库已有的历史提交。

## AI 资讯如何更新

网站是静态 HTML。访客打开页面、搜索和筛选都在浏览器本地完成。每日 GitHub Actions 在公开仓库的标准 Ubuntu 运行器上执行 Python 标准库脚本，使用公开数据和 GitHub 自带的发布权限。无需 Codex 额度、个人电脑、模型密钥或付费推理接口。OpenAI 在这里是公开新闻订阅源。可选的 Ollama 功能仅在手动传入模型参数时运行。

- [news.py](news.py) 保留 OpenAI、Google AI、GitHub、DeepSeek、Qwen Code 官方来源返回的近 14 天动态。IT之家、TechCrunch 和 arXiv 每次各取最多 12 条。IT之家按 AI 关键词过滤，Qwen Code 仅取正式版，arXiv 仅取新论文。媒体标题和预印本均需自行查证。
- [news.json](news.json) 记录北京时间、失败来源和近 14 个自然日的标题及原文链接。来源失败时沿用窗口内的旧记录。DeepSeek 日志只有发布日期。页面时间表示采集检查时间。
- [digest.py](digest.py) 每次构建都按快照时间选取上一个完整的周一至周日，周一自动换期。优先收录已有解读的文章，兼顾主题、来源和发布类消息，标题去重，每个来源最多两条，全期最多五条。文章不足时按实际数量展示。
- 「上周精选」展示日期、重要程度、摘要、要点和原文链接。专题解读由 [readings.json](readings.json) 单独维护，星级和影响是本站判断。公告日期与北京时间不同时会分别标注。中文标题由 [headlines.json](headlines.json) 补充。
- 没有专题解读时，[brief.py](brief.py) 从订阅摘要或更新日志提取最多两句，优先给入选内容安排本地翻译。机译可展开核对原句，缺少合格译文时显示原文，缺少摘要时明确提示。阅读建议按主题匹配。自动星级依据来源、时效与发布类型估算，与仓库星标无关。

## 最新动态如何推荐

[推荐优先](https://krrish127.github.io/star-radar/#news) 默认给出最多 18 条。切到「全部 · 按时间」可以找回被过滤的报道和历史版本。筛选或搜索时，页面也会提示推荐列表之外的匹配项。

- [digest.py](digest.py) 按标题和来源筛选。促销、传闻、客户案例等不进推荐候选。相似标题、同日论文与相关报道、通义千问编程工具的连续发布会尝试合并。上周精选在自己的日期范围内去重。
- 开源和技术发布优先，官方来源加 10 分。时效最多加 32 分，每过 3 天减半。以采集日期为准，离线浏览也能复现同一份结果。
- [news_rank.js](news_rank.js) 在浏览器里为感兴趣的主题加 24 分，逐个挑选下一条，对近期出现过的来源和重复主题降权。同一来源最多 4 条，预印本最多 2 条。选择「设置兴趣」即可调整，兴趣仅保存在本机。
- 推荐依赖标题线索，可能误判，无法验证新闻真实性。媒体报道、官方动态和论文预印本会单独标注，点击标题可阅读原文。

## 自动更新与测试

[每日工作流](.github/workflows/daily.yml) 计划在北京时间每天 08:17 采集，并在 08:47、09:17、12:37 补检。GitHub 可能延迟或跳过定时事件，不能保证准点。它在默认分支运行测试，获取榜单并提交 history、news.json、translations.json 和 index.html 的变化。需要允许 GitHub Actions 运行且允许工作流写入默认分支。也可以在 Actions → Refresh Star Radar → Run workflow 手动运行。采集成功后，同一次工作流会把 index.html 发布到 GitHub Pages。刷新在线榜单即可查看，本机旧副本不会自动同步。推送 index.html 或更改每日工作流也会触发部署，不重复采集。

[补检逻辑](refresh_plan.py) 对所有定时触发一视同仁，排队后先读取默认分支最新提交。缺少今天的项目或资讯快照时重新采集。快照已就绪时，核对 GitHub Pages 和仓库中的 index.html，内容一致则跳过，否则只重新发布。手动运行默认强制采集，勾选 `only_if_due` 可模拟定时补检。工作流不会刷新已经打开的网页或同步个人电脑的离线副本。

如果你 Fork 这个项目，请先在 Settings → Pages 选择 GitHub Actions 作为发布源，再手动运行一次工作流。

[测试工作流](.github/workflows/tests.yml) 在推送和拉取请求时只读运行，检查单元测试及离线重建结果。自动采集用 GitHub Actions 自带的临时令牌搜索公开仓库。主榜收到明确的 403 限流响应时会等待 61 秒再试一次。手动运行时可通过环境变量 `GH_TOKEN` 提供令牌，未设置时仍可匿名搜索。

## 自动英译中

[translate.py](translate.py) 在 GitHub Actions 的 CPU 上翻译没有中文说明的英文简介、资讯标题和入选的来源摘录，每次最多尝试 100 条。优先显示已有中文标题和简介，再显示带有「机译」标记的可用译文。可展开「查看原标题」或「查看原始简介」核对，无可用译文时保留原文。术语和专有名词可能有误，需以原文为准。

- 从 [Argos Translate 模型索引](https://github.com/argosopentech/argospm-index) 获取的英译中 1.9 模型基于 Jörg Tiedemann 和 Santhosh Thottingal 的 OPUS-MT（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。仓库未分发模型权重。依赖和模型均校验 SHA-256。
- 原文摘要值作为缓存键，修改文本后会重新翻译。检测到数字不符、明显重复或截断时保留原文，空字符串记录被过滤的译文。清除相应缓存项可重新尝试。
- 翻译失败时沿用已有缓存和原文。访问页面不会请求翻译服务。离线重建页面无需安装翻译依赖。

## 可选中文摘要

[notes.json](notes.json) 存放以仓库全名为键的中文说明，首批 30 个项目已配有简介。未匹配到中文说明时使用可用机译或原文。若已安装并启动 Ollama，执行 `python3 tracker.py --offline --ollama 模型名`，将模型名换成本机已安装的名称。只有缺少摘要的公开仓库名称和简介会发送给本机模型。请核对模型输出后再分享。每日工作流不会调用 Ollama。

## 根据 README 生成解读

榜单中有解读的仓库可展开「AI 解读」，并点击链接核对原文。首批 4 条依据对应 README 整理。解读是生成时的资料摘要，可能过时。它们存放在 [insights.json](insights.json)，按 GitHub 仓库 ID 缓存，已有条目不会重复生成。

如需扩充，启动本机 Ollama 并使用已安装的模型。用实际模型名替换下面的 MODEL。

```sh
python3 tracker.py --offline --readme-model MODEL --limit 5
```

此处 --offline 只跳过榜单抓取。脚本仍会向 GitHub 请求最多 5 个未缓存项目的公开 README，将每份开头最多 6000 个字符交给本机模型。没有 README 或遇到限流时保留现有内容。只读取文本，不执行仓库代码。请核对结果，修改 insights.json 后运行 `python3 tracker.py --offline`，再一起提交 insights.json 和 index.html。定时工作流会沿用这些解读。

## 浏览和收藏

- **发现项目** 支持列表、卡片、主题分类和深浅配色。按 `/` 聚焦搜索，按名称、用途或解读内容筛选。导出按钮仅下载当前筛选结果。移动端统一使用卡片。
- **我的收藏** 用浏览器 localStorage 保存仓库 ID 和最近一次看到的记录，无需登录。每次打开网站，若近 30 份快照里仍有该仓库，会更新本机记录。离榜后只展示最后观测值。不同浏览器或离线副本之间不自动同步，清除站点数据会删除收藏。
- **AI 解读** 汇总所选日期有 README 解读的仓库。**AI 资讯** 包含上周精选和近 14 天的最新动态，支持搜索标题、主题和来源。

## [个人学习库](https://krrish127.github.io/star-radar/#saved)

1. 在项目详情点击「收藏并记笔记」，或到「我的收藏」点击「写笔记」。默认状态为「待体验」，也可改为「学习中」或「已掌握」。
2. 按状态筛选、搜索笔记，或勾选「仅看有笔记」。默认按学习记录最近编辑时间排列。笔记为纯文本，上限 10,000 个字符。
3. 状态和笔记自动保存在本机浏览器。取消收藏后记录仍保留在浏览器，重新收藏同一仓库即可恢复。仅按 GitHub 仓库 ID 关联。清除站点数据会清除记录，建议事先做好备份。
4. 「备份笔记与收藏」下载包含当前全部收藏及其学习记录的明文 JSON 文件，不包括已取消收藏的记录。请妥善保管。新设备用「导入备份」选取文件，核对新增数量后合并。已有的本地学习记录优先。普通列表导出和项目分享链接均不包含笔记。

## 详情与对比

- 点击项目下方的「详情」，用左右方向键在当前筛选结果间切换，按 Esc 关闭。也可以搜索许可证（例如 MIT）和仓库主题标签。
- 点击「对比」选择 2–3 个仓库。可跨热门榜、新秀榜和收藏选择。切换栏目会保留各栏的筛选条件，刷新页面会清空临时筛选和对比列表。
- 详情和对比窗口的「复制链接」只分享公开仓库名。收件人看到各项目最近的记录，可能与分享时的数据不同。链接所指项目全部或部分离开最近 30 份快照后，页面会提供 GitHub 原仓库入口。
- 「未识别」表示 GitHub 没有返回明确的许可证标识。请以仓库的许可证文件为准。历史记录缺少的数据以横线表示。

## 开发

修改 template.html、style.css、app.js、details.js、study.js、growth.js 或 chart.js 后运行 `python3 tracker.py --offline`。生成器将样式、脚本、项目数据和资讯内嵌到一个 HTML 文件中。提交源文件时请一并提交更新后的 index.html。主题分类规则在 app.js 的 rules 中。新闻来源及允许的域名在 news.py 的 FEEDS 中。更新新闻时无需 AI 密钥。

## [新秀推荐](https://krrish127.github.io/star-radar/#picks)

在「我的兴趣」多选方向，匹配项目会排到前面。下方的分类按钮则只显示该主分类。勾选「仅看 10–79 Star」可专看小项目。兴趣和收藏只留在当前浏览器，选择不会改变 GitHub 的采集请求。

每天从最近 7 个 UTC 自然日创建的项目中，按最近更新分别取 10–79、80–499 Star 两组，每组最多 60 个。去除热门榜重复项、Fork、归档仓库、缺少语言、简介、代码体积或明确 SPDX 许可证的仓库，并按关键词过滤部分推广内容。某组获取失败会在页面提示。这里只是抽样，未审计项目代码或验证 Star 来源。

推荐排序优先考虑所选主题，再参考已收藏项目的主分类（可关闭），最后按新鲜度、较小的 Star 规模、相邻快照的净增长和 Fork 数综合排序。规则见 match.js。没有前日记录时不推测增长。上榜记录可跨新秀和热门榜追踪。中文简介、机译和原始说明都可以搜索。

开发时运行 `node test_growth.js`、`node test_match.js`、`node test_news_rank.js`、`node test_study.js` 和 `python3 -m unittest -v` 检查趋势、排序、学习库和采集流程。

## 许可状态

本仓库尚未指定开源许可证。展示的第三方项目和资讯各自适用原有的许可与使用条款。
