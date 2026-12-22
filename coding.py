"""Collect public development resources without downloading or executing repository code."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
import json
import re
import subprocess
from urllib.parse import urlencode

from systems import additions, scenarios
from components import seed_components, scheduled_seeds
from discovery import PROMOTION
from tracker import ROOT, extract, read, save

TARGET = ROOT / 'coding.json'
DAILY = {
    'ai-sdk': ('SDK', 'Agent 编排'),
    'agent-skills': ('Skill', '代码生成'),
    'mcp-server': ('MCP', '工具与集成'),
    'coding-agent': ('项目', '代码生成'),
}
ROTATION = {
    'spec-driven-development': '需求与设计', 'form-builder': '界面与表单', 'openapi': '接口与后端',
    'code-search': '上下文与检索', 'data-visualization': '表格与报表', 'orm': '数据与迁移',
    'authorization': '身份与权限', 'workflow-engine': '流程与审批', 'document-processing': '办公与文档',
    'low-code': '应用搭建', 'code-review': '代码审查',
    'code-playground': '运行与预览', 'end-to-end-testing': '测试与评估', 'observability': '交付与监控',
}
# Require an actual development use in the title or description in addition to the tag.
SIGNALS = {
    'ai-sdk': r'sdk\b|开发包',
    'agent-skills': r'\btest(ing)?\b|\bdebug(gers?|ging)?\b|frontend|backend|web app|code review|coding agents?|developer tools|代码审查|开发工具',
    'mcp-server': r'computer use|browser|database|postgres|github actions|devtools|developer|documentation|debug|playwright|数据库|浏览器',
    'coding-agent': r'coding agents?|coding assistant|software engineer|code editor|code generation|code review|编程|代码生成',
    'spec-driven-development': r'specification|spec.driven|requirements|spec kit|openspec|规格|需求',
    'form-builder': r'form[ -]?(builder|engine|renderer|generator|designer)|schema.{0,20}form|表单',
    'openapi': r'openapi|swagger|api (design|test|client|documentation|gateway)|接口文档',
    'code-search': r'code.{0,12}(search|index|retriev)|search.{0,12}code|代码检索',
    'data-visualization': r'charts?|dashboards?|data visualization|数据可视化|图表',
    'orm': r'\borm\b|object.relational|query builder|database migration|数据库迁移',
    'authorization': r'access control|permissions?|rbac|authorization|权限',
    'workflow-engine': r'workflow|bpmn|approval|工作流|审批',
    'document-processing': r'document|spreadsheet|pdf|docx|xlsx|文档|表格',
    'low-code': r'low.code|no.code|app builder|internal tools|低代码|无代码',
    'code-review': r'code review|pull request|static analysis|代码审查|代码评审',
    'code-playground': r'playground|sandbox|code editor|live preview|编辑器|沙箱',
    'end-to-end-testing': r'e2e|end.to.end|browser testing|playwright|端到端',
    'observability': r'observability|tracing|monitoring|telemetry|可观测|监控',
}
NOISE = re.compile(r'awesome[- ]|curated list|collection of links|viral|video generation|game agent|'
                   r'marketing|health data|scientific figure|revenue|earn money|free credits|短剧|游戏|赚钱|免费额度', re.I)
INDUSTRIES = {g['topic']: g for g in scenarios()}
SIGNALS.update({t: g['signal'] for t, g in INDUSTRIES.items()})
ERRORS = (OSError, subprocess.SubprocessError, KeyError, ValueError, TypeError)


def catalog():
    tasks, seeds = {}, {}
    for line in (ROOT / 'resources.txt').read_text(encoding='utf8').splitlines():
        if not line or line.startswith('#'):
            continue
        if line.startswith('['):
            stage, task = line[1:].split('] ', 1)
            tasks[stage] = task
        else:
            name, kind, summary = line.split('|')
            seeds[name] = (kind, stage, summary)
    seed_components(tasks, seeds)
    return tasks, seeds


def api(path):
    return json.loads(subprocess.check_output(['gh', 'api', '--hostname', 'github.com', path],
                                              timeout=16))


def skill_paths(data):
    paths = set()
    for item in data['tree']:
        path = item['path']
        if (item['type'] == 'blob' and item.get('mode') in ('100644', '100755')
                and re.fullmatch(r'(?:[\w.-]+/)*SKILL\.md', path)
                and not {'.', '..', 'template', 'node_modules', 'demo-skill', 'fixtures', 'testdata'}.intersection(path.split('/'))):
            paths.add(path)
    if not paths and data.get('truncated'):
        raise ValueError('目录不完整')
    return sorted(paths, key=lambda p: (p.count('/'), p))[:400]


def resource(repo, kind, stage, summary, topic, day, get):
    if any(repo.get(flag) for flag in ('private', 'archived', 'fork', 'disabled')):
        return
    row = extract({'items': [repo]})[0]
    name = row['name']
    if topic:
        text = name + ' ' + row['description']
        if (not row['license'] or not row['description'] or not repo.get('size')
                or PROMOTION.search(text) or topic not in repo.get('topics', [])
                or NOISE.search(text) or not re.search(SIGNALS[topic], text, re.I)):
            return
        if kind == 'MCP' and 'mcp' not in text.lower():
            return
        if topic in DAILY:
            for pattern, target in [
                (r'sandbox|playground', '运行与预览'), (r'docx|word engine|spreadsheet', '办公与文档'),
                (r'code intelligence|code search', '上下文与检索'), (r'website templates|art direction|frontend', '界面与表单'),
                (r'code review|review, QA', '代码审查')]:
                if re.search(pattern, text, re.I):
                    stage = target
                    break
    if kind == 'Skill':
        paths = skill_paths(get(f'repos/{name}/git/trees/HEAD?recursive=1'))
        if not paths:
            return
        row['skills'] = paths
    row.update(kind=kind, stage=stage, summary=summary, topic=topic,
               pushed=repo['pushed_at'][:10], asOf=str(day))
    return row


def discover(topic, kind, stage, day, get, excluded):
    q = f'topic:{topic} is:public archived:false fork:false stars:>=20 pushed:>={day-timedelta(days=90)}'
    result = get('search/repositories?' + urlencode(dict(q=q, sort='updated', per_page=30)))
    if result.get('incomplete_results'):
        raise ValueError('搜索不完整')
    candidates = []
    attempts = 0
    for repo in sorted(result['items'], key=lambda r: r['created_at'], reverse=True):
        if repo['id'] in excluded:
            continue
        if kind == 'Skill' and re.search(SIGNALS[topic], repo['full_name'] + ' ' + (repo.get('description') or ''), re.I):
            attempts += 1
            if attempts > 8:
                break
        row = resource(repo, kind, stage, '', topic, day, get)
        if row:
            candidates.append(row)
            if len(candidates) == 3:
                break
    return candidates


def collect(now, previous, get=api):
    day = now.date()
    tasks, seeds = catalog()
    stale = {r['name'].lower(): r for r in previous.get('items', []) if not r['topic']}
    missing = []

    refresh = set(scheduled_seeds(seeds, stale, day))

    def tracked(name):
        if name not in refresh:
            return dict(stale[name.lower()], summary=seeds[name][2])

        try:
            return resource(get('repos/' + name), *seeds[name], '', day, get)
        except ERRORS:
            missing.append(name)
            return stale.get(name.lower())

    with ThreadPoolExecutor(4) as pool:
        rows = [r for r in pool.map(tracked, seeds) if r]
    rows = list({r['id']: r for r in rows}.values())
    seen = {r['id'] for r in rows}
    offset = day.toordinal() % 4
    topics = dict(DAILY, **{t: ('项目', s) for t, s in ROTATION.items()})
    scheduled = set(DAILY) | set(list(ROTATION)[offset::4])
    # At most 10 searches per collection, including two industry topics.
    topics.update({t: ('项目', '行业应用') for t in INDUSTRIES})
    scheduled.update(list(INDUSTRIES)[day.toordinal() % 7::7])
    for topic, (kind, stage) in topics.items():
        batch = None
        if topic in scheduled:
            try:
                batch = discover(topic, kind, stage, day, get, seen)
            except ERRORS:
                missing.append(topic)
        if batch is None:
            batch = [r for r in previous.get('items', []) if r['topic'] == topic
                     and r['asOf'] >= str(day - timedelta(days=7))]
        for row in batch:
            if row['id'] not in seen:
                seen.add(row['id'])
                rows.append(row)
    if not any(r['asOf'] == str(day) for r in rows) or not any(not r['topic'] for r in rows):
        raise ValueError('采集失败，沿用上次开发资源')
    return dict(checked=now.isoformat(timespec='minutes'), tasks=tasks, items=rows,
                missing=sorted(missing), **additions(previous, rows, day))


if __name__ == '__main__':
    snapshot = collect(datetime.now(timezone(timedelta(hours=8))), read(TARGET, {}))
    save(TARGET, json.dumps(snapshot, ensure_ascii=False, indent=2) + '\n')
    print('开发资源', len(snapshot['items']), '未刷新', snapshot['missing'])
