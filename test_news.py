import unittest
from unittest.mock import patch

import news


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
        previous = [{"source":"OpenAI","date":"2026-12-15"}, {"source":"Google AI","date":"2026-12-13"}]
        new = {"source":"Google AI","date":"2026-12-18"}
        with patch.object(news, "fetch", side_effect=lambda source: [new] if source == "Google AI" else []):
            self.assertEqual(news.refresh(previous), [new, previous[0]])

    def test_invalid_feed(self):
        with patch.object(news.subprocess, "check_output", return_value=b"<bad>"):
            self.assertEqual(news.fetch("GitHub"), [])
