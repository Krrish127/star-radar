"""Curated integration choices. Repository metadata stays in the shared catalog."""
from pathlib import Path


def components():
    records = []
    for line in Path(__file__).with_name('components.txt').read_text(encoding='utf8').splitlines():
        if not line or line.startswith('#'):
            continue
        if line.startswith('@'):
            family = line[1:]
        elif line.startswith('>'):
            title, cases, tip, check = line[1:].split('|')
            record = dict(family=family, title=title, cases=cases.split(), tip=tip,
                          check=check, options=[])
            records.append(record)
        else:
            name, stack, note = line.split('|')
            record['options'].append(dict(name=name, stack=stack.split(','), note=note))
    return records


def seed_components(tasks, seeds):
    tasks['行业组件'] = '用模拟数据核对组件的输入、输出、异常状态和集成边界。'
    for part in components():
        for option in part['options']:
            seeds.setdefault(option['name'], ('项目', '行业组件', part['title']+'。'+option['note']))


def scheduled_seeds(seeds, previous, day):
    # Original watchlist entries keep their daily cadence. Stale/missing rows retry immediately.
    from datetime import timedelta
    for index, (name, (_, stage, _)) in enumerate(seeds.items()):
        row = previous.get(name.lower())
        if (stage != '行业组件' or not row or index % 4 == day.toordinal() % 4
                or row['asOf'] <= str(day - timedelta(days=4))):
            yield name
