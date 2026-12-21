"""Collect public announcements and headlines. No model or account required."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone, timedelta
from email.utils import parsedate_to_datetime
import html
import json
import re
import subprocess
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

CST = timezone(timedelta(hours=8))
FEEDS = {
    "OpenAI": ("https://openai.com/news/rss.xml", {"openai.com"}),
    "Google AI": ("https://blog.google/innovation-and-ai/technology/ai/rss/", {"blog.google"}),
    "GitHub": ("https://github.blog/ai-and-ml/feed/", {"github.blog", "blog.github.com"}),
    "DeepSeek": ("https://api-docs.deepseek.com/zh-cn/updates/", {"api-docs.deepseek.com"}),
    "Qwen Code": ("https://api.github.com/repos/QwenLM/qwen-code/releases", {"github.com"}),
    "IT之家": ("https://www.ithome.com/rss/", {"www.ithome.com"}),
    "TechCrunch": ("https://techcrunch.com/category/artificial-intelligence/feed/", {"techcrunch.com"}),
    "arXiv": ("https://rss.arxiv.org/rss/cs.AI", {"arxiv.org"}),
}
AI = re.compile(r"(?<![a-z])ai(?![a-z])|人工智能|大模型|智能体|千问|豆包|智谱|文心|DeepSeek|Kimi|GPT|Gemini|Claude|OpenAI|Copilot|Qwen", re.I)


def candidates(source, data):
    if source == "DeepSeek":
        day = None
        for level, anchor, heading in re.findall(r'<h([23])\b[^>]* id="([^"]+)">([^<]+)', data.decode()):
            if level == "2":
                match = re.search(r"\d{4}-\d{2}-\d{2}", heading)
                day = match[0] if match else None
            elif day:
                yield html.unescape(heading), FEEDS[source][0] + "#" + anchor, day + "T00:00+08:00"
    elif source == "Qwen Code":
        for row in json.loads(data):
            if not isinstance(row, dict) or row.get("prerelease") or row.get("draft"):
                continue
            tag = str(row.get("tag_name"))
            if re.fullmatch(r"v\d+\.\d+\.\d+", tag):
                url = f"https://github.com/QwenLM/qwen-code/releases/tag/{tag}"
                yield f"通义千问编程工具 Qwen Code {tag} 发布", url, row.get("published_at")
    else:
        channel = ET.fromstring(data).find("channel")
        if channel is None:
            return
        for item in channel.findall("item"):
            title = item.findtext("title") or ""
            if source == "IT之家" and (not AI.search(title) or re.search("优惠券|直降|到手价", title)):
                continue
            if source == "arXiv" and item.findtext("{*}announce_type") != "new":
                continue
            yield title, item.findtext("link") or "", item.findtext("pubDate") or channel.findtext("pubDate")


def parse(source, data):
    if len(data) > 8_000_000 or b"<!ENTITY" in data.upper():
        raise ValueError("unsupported feed")
    entries = {}
    for title, url, value in candidates(source, data):
        title = " ".join(title.split())
        url = url.strip()
        try:
            parsed = urlsplit(url)
            if not title or parsed.scheme != "https" or parsed.netloc not in FEEDS[source][1]:
                continue
            if source == "GitHub" and "/ai-and-ml/" not in parsed.path:
                continue
            if source in ("DeepSeek", "Qwen Code"):
                date = datetime.fromisoformat((value or "").replace("Z", "+00:00"))
            else:
                date = parsedate_to_datetime(value or "")
            if not date.tzinfo:
                continue
            stamp = date.astimezone(CST).isoformat(timespec="minutes")
        except (ValueError, TypeError, OverflowError, AttributeError):
            continue
        entries[url] = dict(title=title[:230], url=url, source=source, date=stamp)
    return sorted(entries.values(), key=lambda item: item["date"], reverse=True)


def fetch(source):
    try:
        data = subprocess.check_output(["/usr/bin/curl", "-qfsSL", "--proto", "=https", "--compressed",
            "--max-filesize", "8000000", "--max-time", "30", "--retry", "1", FEEDS[source][0]])
        return parse(source, data)
    except (subprocess.CalledProcessError, OSError, ET.ParseError, ValueError, TypeError, LookupError):
        return []


def refresh(previous, now):
    # Retain the full previous calendar week even when an RSS feed rolls over.
    stamp = now.astimezone(CST).isoformat(timespec="minutes")
    cutoff = (now.astimezone(CST).date() - timedelta(days=13)).isoformat()
    entries, failed = {}, []
    with ThreadPoolExecutor(max_workers=5) as pool:
        for source, items in zip(FEEDS, pool.map(fetch, FEEDS)):
            fresh = [a for a in items if cutoff <= a["date"] <= stamp][:12]
            if not items:
                failed.append(source)
                print(source, "未获取资讯，保留近期记录")
            for item in fresh:
                entries[item["url"].rstrip("/")] = item
    for item in previous:
        if cutoff <= item["date"] <= stamp:
            entries.setdefault(item["url"].rstrip("/"), item)
    articles = sorted(entries.values(), key=lambda a: a["date"], reverse=True)
    return dict(checked=stamp, failed=failed, articles=articles)
