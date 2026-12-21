from io import BytesIO
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

import insights


class InsightTests(unittest.TestCase):
    def setUp(self):
        self.rows = [dict(id=i, name=f"team/project{i}") for i in range(3)]

    def test_cached_items_do_not_consume_limit(self):
        cache = {"0": "旧条目"}
        with patch("insights.readme", return_value="source") as fetch, \
             patch("insights.explain", return_value="解读"):
            insights.enrich(self.rows, cache, "test", 1)
        fetch.assert_called_once_with("team/project1")
        self.assertEqual(cache, {"0": "旧条目", "1": "解读"})

    def test_limits(self):
        with patch("insights.urlopen", return_value=BytesIO(b"x" * 40000)):
            self.assertEqual(len(insights.readme("team/sample")), 6000)
        with self.assertRaises(ValueError):
            insights.readme("team/../other")

    def test_missing_and_unavailable(self):
        cache = {}
        with patch("insights.readme", side_effect=[HTTPError("url",404,"",{},None), "source"]), \
             patch("insights.explain", side_effect=OSError):
            insights.enrich(self.rows, cache, "test", 3)
        self.assertEqual(cache, {})

    def test_reject_links(self):
        with patch("insights.urlopen", return_value=BytesIO('{"response":"请看 https://example.org"}'.encode())):
            self.assertEqual(insights.explain("team/sample", "source", "test"), "")
