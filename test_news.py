import unittest
from unittest.mock import patch

import news
import digest


class NewsTests(unittest.TestCase):
    def test_source_validation_and_duplicates(self):
        def item(host):
            return f"""<item><title> Example  &amp; AI </title><link>https://{host}/post</link>
                       <pubDate>Fri, 18 Dec 2026 19:00:00 GMT</pubDate></item>"""
        xml = "<rss><channel>" + item("openai.com") * 2 + item("openai.com.example.org") + "</channel></rss>"
        self.assertEqual(news.parse("OpenAI", xml.encode()), [
            dict(title="Example & AI", date="2026-12-19T03:00+08:00",
                 url="https://openai.com/post", source="OpenAI")
        ])

    def test_failed_feed_preserves_last_result(self):
        now = news.datetime(2026, 12, 21, 8, 17, tzinfo=news.CST)
        old = dict(source="OpenAI", date="2026-12-15", url="https://openai.com/old")
        expired = dict(old, date="2026-12-07", url="https://openai.com/expired")
        new = dict(source="Google AI", date="2026-12-18", url="https://blog.google/new")
        future = dict(new, date="2026-12-22", url="https://blog.google/future")
        with patch.object(news, "fetch", side_effect=lambda s: [new, future] if s == "Google AI" else []):
            data = news.refresh([old, expired, dict(new, url=new["url"]+"/")], now)
        self.assertEqual(data["articles"], [new, old])
        self.assertIn("OpenAI", data["failed"])
        self.assertNotIn("Google AI", data["failed"])

    def test_public_sources(self):
        html = '<h2 id="a">时间: 2026-12-14</h2><h3 id="flash">Flash 更新<a></a></h3>'
        deep = news.parse("DeepSeek", html.encode())[0]
        self.assertTrue(deep["url"].endswith("#flash"))
        self.assertEqual(deep["date"], "2026-12-14T00:00+08:00")
        release = dict(tag_name="v1.2.3", published_at="2026-12-20T21:00:00Z")
        payload = [release, dict(release, tag_name="v1.2.4", prerelease=True),
                   dict(release, draft=True, tag_name="v1.2.5"), dict(release, tag_name="nightly")]
        qwen = news.parse("Qwen Code", news.json.dumps(payload).encode())
        self.assertEqual(len(qwen), 1)
        self.assertEqual(qwen[0]["date"], "2026-12-21T05:00+08:00")

    def test_chinese_feed_and_preprints(self):
        def item(title, host, kind):
            return f'<item><title>{title}</title><link>https://{host}/{title}</link><announce_type>{kind}</announce_type></item>'
        def rss(*items):
            return ('<rss><channel><pubDate>Fri, 18 Dec 2026 19:00:00 GMT</pubDate>'
                    + ''.join(items) + '</channel></rss>').encode()
        tech = rss(*(item(t,"www.ithome.com","") for t in ("火箭", "智能体", "AI优惠券", "RAID")))
        self.assertEqual([a["title"] for a in news.parse("IT之家", tech)], ["智能体"])
        papers = rss(item("A","arxiv.org","replace"),item("B","arxiv.org","new"))
        self.assertEqual([a["title"] for a in news.parse("arXiv", papers)], ["B"])

    def test_week_rollover_no_notes(self):
        days = ["2026-12-27", "2026-12-28", "2027-01-03", "2027-01-04"]
        items = [dict(title="Paper"+d, date=d, url=d, source="arXiv") for d in days]
        result = digest.build(dict(checked="2027-01-04", failed=[], articles=items), {}, {})
        self.assertEqual((result["start"], result["end"]), (days[1], days[2]))
        self.assertEqual([a["date"] for a in result["picks"]], [days[2], days[1]])
        self.assertIsNone(result["picks"][0]["note"])
        self.assertEqual(result["picks"][0]["topic"], "研究进展")
        self.assertEqual(digest.build(dict(checked="2027-01-18", failed=[], articles=items), {}, {})["picks"], [])

    def test_week_limits_and_duplicates(self):
        items = [dict(title=f"Paper {i}", date="2026-12-16", url=str(i), source=src)
                 for i,src in enumerate(["arXiv"]*5+["GitHub"]*4+["Google AI"]*3)]
        items.append(dict(items[0],url="other"))
        picks = digest.build(dict(checked="2026-12-21", failed=[], articles=items), {}, {})["picks"]
        self.assertEqual(len({a["title"] for a in picks}), 5)
        self.assertLessEqual(sum(a["source"]=="arXiv" for a in picks), 2)

    def test_invalid_feed(self):
        with patch.object(news.subprocess, "check_output", return_value=b"<bad>"):
            self.assertEqual(news.fetch("GitHub"), [])
