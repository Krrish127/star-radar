"""Collect publisher headlines only. A failed feed keeps its last good snapshot."""
from concurrent.futures import ThreadPoolExecutor
from datetime import timezone, timedelta
from email.utils import parsedate_to_datetime
import subprocess
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

FEEDS = {
    "OpenAI": ("https://openai.com/news/rss.xml", {"openai.com"}),
    "Google AI": ("https://blog.google/innovation-and-ai/technology/ai/rss/", {"blog.google"}),
    "GitHub": ("https://github.blog/ai-and-ml/feed/", {"github.blog", "blog.github.com"}),
}


def parse(source, data):
    if len(data) > 8_000_000 or b"<!ENTITY" in data.upper():
        raise ValueError("unsupported feed")
    entries = {}
    for item in ET.fromstring(data).findall("./channel/item"):
        title = " ".join((item.findtext("title") or "").split())
        url = (item.findtext("link") or "").strip()
        try:
            parsed = urlsplit(url)
            if not title or parsed.scheme != "https" or parsed.netloc not in FEEDS[source][1]:
                continue
            if source == "GitHub" and "/ai-and-ml/" not in parsed.path:
                continue
            date = parsedate_to_datetime(item.findtext("pubDate") or "")
            if not date.tzinfo:
                continue
        except (ValueError, TypeError, OverflowError):
            continue
        stamp = date.astimezone(timezone(timedelta(hours=8))).isoformat(timespec="minutes")
        entries[url] = dict(title=title[:230], url=url, source=source, date=stamp)
    return sorted(entries.values(), key=lambda item: item["date"], reverse=True)[:8]


def fetch(source):
    try:
        data = subprocess.check_output(["/usr/bin/curl", "-qfsSL", "--proto", "=https",
            "--max-filesize", "8000000", "--max-time", "20", "--retry", "1", FEEDS[source][0]])
        return parse(source, data)
    except (subprocess.CalledProcessError, OSError, ET.ParseError, ValueError):
        return []


def refresh(previous):
    result = []
    with ThreadPoolExecutor(max_workers=3) as pool:
        for source, items in zip(FEEDS, pool.map(fetch, FEEDS)):
            if not items:
                print(source, "未获取新资讯，沿用已有数据")
                items = [entry for entry in previous if entry["source"] == source]
            result.extend(items)
    return sorted(result, key=lambda item: item["date"], reverse=True)
