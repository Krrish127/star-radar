"""Conservative sentence extraction for weekly news, using public feed text only."""
from html import unescape
from html.parser import HTMLParser
import re


class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.skip = False

    def handle_starttag(self, tag, attrs):
        if tag in ('style', 'script', 'noscript'):
            self.skip = True
        if tag in ('p', 'br', 'li', 'div', 'h2', 'h3'):
            self.parts.append('\n')

    def handle_endtag(self, tag):
        if tag in ('style', 'script', 'noscript'):
            self.skip = False

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)


def extract(raw, title):
    """Keep up to two complete, short sentences, not a clipped article body."""
    if not isinstance(raw, str) or not raw:
        return []
    parser = Text()
    raw = re.sub(r'\(\[#\d+\]\(https?://[^\s]+\)\)', '', raw[:8000])
    try:
        parser.feed(raw)
        parser.close()
    except (ValueError, AssertionError):
        return []
    text = unescape(''.join(parser.parts)).replace('\u200b', '')
    text = re.sub(r'^.*?Announce Type:.*?Abstract:\s*', '', text, flags=re.S)
    text = re.sub(r'^\s*IT之家\s*\d+\s*月\s*\d+\s*日消息[，,]?', '', text)
    lines = []
    for paragraph in text.splitlines():
        paragraph = ' '.join(paragraph.strip(' -*•\t').split())
        if not paragraph or paragraph.startswith('#'):
            continue
        for sentence in re.split(r'(?<=[。！？])|(?<=[.!?])\s+(?=[A-Z0-9])', paragraph):
            sentence = sentence.strip()
            minimum, limit = (10, 130) if re.search('[一-龥]', sentence) else (15, 230)
            if re.match(r'^[A-Za-z .0-9-]+:\s*[0-9.]+%?$', sentence):
                continue
            if not minimum <= len(sentence) <= limit or sentence.endswith(('...', '…', ',', '，', ':', '：')):
                continue
            if re.search(r'https?://|read more|the post .*appeared|subscribe|click here|点击查看|扫码|<|>', sentence, re.I):
                continue
            if sentence.rstrip('。.').casefold() == title.rstrip('。.').casefold() or sentence in lines:
                continue
            lines.append(sentence)
            if len(lines) == 2:
                return lines
    return lines


def summarize(story, machine):
    from translate import key
    note = story['note']
    if note:
        return dict(lead=note['event'], points=note.get('points', []), label='专题解读')
    translated = []
    original = story.get('excerpt', [])
    used_model = False
    for part in original:
        if re.search('[一-龥]', part):
            translated.append(part)
        elif machine.get(key(part)):
            result = machine[key(part)].replace('全复式', '全双工')
            if 'release' in part.lower() and ('释放' in result or '失败' in result and 'fail' not in part.lower()):
                break
            translated.append(result)
            used_model = True
        else:
            break
    if translated:
        return dict(lead=translated[0], points=translated[1:], original=original if used_model else [],
                    label='来源摘录 · 机译' if used_model else '来源摘录')
    if original:
        return dict(lead=original[0], points=original[1:], label='原文摘录')
    return dict(lead='', points=[], label='仅有标题')
