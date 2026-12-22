# Star Radar

Find new GitHub projects, compare their Star growth and follow AI news in one Chinese-language dashboard.

[Live dashboard](https://krrish127.github.io/star-radar/) · [Developer resources](https://krrish127.github.io/star-radar/#coding) · [Fastest growing](https://krrish127.github.io/star-radar/#growth) · [Weekly AI digest](https://krrish127.github.io/star-radar/#news) · [中文](README.md)

![Star gains and percentage growth over a measured interval](docs/growth.png)

## What the numbers mean

The daily sample includes the 30 most starred public repositories created in the past seven UTC calendar days with more than five stars. A second sample covers smaller projects with 10–499 stars. Star Radar matches repository IDs across both lists.

The growth view ranks positive gains against the previous day, three days ago, or the first observation on the same day. Only available intervals appear. Missing observations are excluded. A project growing from 10 to 20 stars has gained 10 stars and grown by 100%. Small starting counts can exaggerate percentage gains.

## Developer resources

Browse [industry systems](https://krrish127.github.io/star-radar/#coding/industry) to compare reference projects and copy example requirements with acceptance tests. The [weekly view](https://krrish127.github.io/star-radar/#coding/weekly) tracks first appearances by repository ID over seven Beijing calendar days. Industry topics rotate in pairs over a week. The site does not send requirements to any model.

The [component library](https://krrish127.github.io/star-radar/#coding/components) maps industry systems to reusable tools. Compare alternatives, copy a development brief with an acceptance check, or export the filtered shortlist. Additional repositories rotate over four daily collections. These are research suggestions. Check licensing, deployment and service costs before integration.

Open the [ExcelJS guide](https://krrish127.github.io/star-radar/#coding/components/guide/27786663) or search by package or API. Export one guide or the filtered selection as Markdown. The [137 guides](guides.txt) include setup, key APIs, examples, expected outcomes and alternatives. 62 basic examples have [recorded checks](guide_checks.json) and pinned direct dependencies. Some examples require a host project, hardware or a running service. Validate the business workflow separately.

Guides are maintained in the repository. A change to the environment type, packages or sample code invalidates its check badge. Daily jobs refresh repository metadata. The static site displays samples as text without installing their dependencies, running them or calling Codex or paid models.

Explore SDKs, Skill repositories, MCP servers and development tools by engineering task. The catalog combines a [watchlist](resources.txt) with daily GitHub topic searches and a four-day rotation for additional topics. Only repositories with matching skill files appear under Skill. File paths and GitHub metadata do not establish safety, compatibility or permission to use a component. Export the filtered results as a Markdown evaluation checklist without private notes.

## How it runs

GitHub Actions collects public data daily at approximately 08:17 Beijing time. Recovery checks at 08:47, 09:17 and 12:37 collect missing snapshots or republish a stale site. They skip collection and publication if the site is current. Scheduled events may be delayed or dropped. It builds a standalone HTML file and publishes it to GitHub Pages. Optional CPU translation uses a checksum-verified English-to-Chinese Argos model based on OPUS-MT. Translations are cached by input text. The original stays available when translation fails. No paid inference API, Codex credentials or personal computer is required for updates.

Open `index.html` offline to explore up to 30 snapshots. Bookmarks, preferences and study notes stay in the current browser. Export a backup before changing devices.

## Recommended news

The news feed ranks up to 18 stories by technical relevance, freshness, source and optional topic preferences. It reduces repeated coverage and highlights at most four items per publisher, including at most two preprints. Switch to the chronological view for the full archive. Preferences stay in the browser. Headlines and descriptions default to Chinese when available. Machine translations are labeled and originals remain accessible.

## Local checks

The core build needs Python 3.9+ and curl. JavaScript tests run with Node.js.

```sh
python3 tracker.py --offline
python3 -m unittest -q
node test_growth.js
node test_match.js
node test_news_rank.js
node test_study.js
```

The repository currently has no open-source license. Linked projects, news and third-party models retain their own terms.
