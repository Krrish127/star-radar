"""Industry scenarios and rolling seven-day additions. All dates use Beijing time."""
from datetime import timedelta
from pathlib import Path


def scenarios():
    groups = []
    for line in Path(__file__).with_name('systems.txt').read_text(encoding='utf8').splitlines():
        if not line or line.startswith('#'):
            continue
        if line.startswith('@'):
            slug, title, topic, signal = line[1:].split('|', 3)
            group = dict(slug=slug, title=title, topic=topic, signal=signal, cases=[])
            groups.append(group)
        else:
            slug, name, roles, flow, fields, check, a, b, c, d, first, second = line.split('|')
            group['cases'].append(dict(slug=slug, name=name, roles=roles, flow=flow,
                                       fields=fields, check=check, refs=[a, b, c, d], focus=[first, second]))
    return groups


def additions(previous, rows, day):
    # The pre-feature catalog has no reliable first-seen dates. It is a baseline.
    seen = set(previous.get('seen', []))
    seen.update(r['id'] for r in previous.get('items', []))
    since = str(day - timedelta(days=6))
    recent = {r['id']: r for r in previous.get('recent', [])
              if since <= r['added'] <= str(day)}
    seen.update(recent)
    for row in rows:
        key = row['id']
        if key not in seen:
            recent[key] = dict(row, added=str(day))
        elif key in recent:
            recent[key] = dict(row, added=recent[key]['added'])
        seen.add(key)
    return dict(seen=sorted(seen), since=since,
                recent=sorted(recent.values(), key=lambda r: r['added'], reverse=True))
