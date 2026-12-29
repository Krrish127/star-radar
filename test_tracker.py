import json
from datetime import date
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import tracker
from tracker import compare, extract

class TrackerTests(unittest.TestCase):
    @patch.dict("os.environ", GH_TOKEN="test-only-token")
    @patch("tracker.subprocess.check_output", return_value=b'{"items":[]}\n200')
    def test_search_auth_public_only(self, curl):
        for sort in ("stars", "updated"):
            self.assertEqual(tracker.fetch(date(2026, 12, 29), sort=sort), {"items": []})
            command = curl.call_args.args[0]
            self.assertIn("is%3Apublic", command[-1])
            self.assertNotIn("test-only-token", str(command))
            self.assertIn("@-", command)
            self.assertEqual(curl.call_args.kwargs["input"], b"Authorization: Bearer test-only-token\n")

    @patch.dict("os.environ", GH_TOKEN="")
    @patch("tracker.time.sleep")
    @patch("tracker.subprocess.check_output")
    def test_rate_limit_recovery_and_anonymous_mode(self, curl, sleep):
        blocked = b'{"message":"API rate limit exceeded"}\n403'
        curl.side_effect = [blocked, b'{"items":[1]}\n200', blocked, blocked]
        self.assertEqual(tracker.fetch(date.today()), {"items": [1]})
        sleep.assert_called_once_with(61)
        self.assertEqual(curl.call_args.kwargs["input"], b"")
        with self.assertRaisesRegex(ValueError, "限流.*403"):
            tracker.fetch(date.today())
        self.assertEqual(curl.call_count, 4)

    @patch("tracker.time.sleep")
    @patch("tracker.subprocess.check_output")
    def test_no_wait_for_permission_error_or_optional_search(self, curl, sleep):
        curl.side_effect = [b'Forbidden\n403', b'API rate limit exceeded\n403']
        with self.assertRaisesRegex(ValueError, "请求失败.*403"):
            tracker.fetch(date.today())
        with self.assertRaisesRegex(ValueError, "限流.*403"):
            tracker.fetch(date.today(), sort="updated")
        sleep.assert_not_called()

    def test_delta(self):
        rows = [dict(id=i, name=str(i), stars=10) for i in range(4)]
        yesterday = [dict(id=i, stars=n) for i,n in enumerate([6,12,10])]
        self.assertEqual([r["delta"] for r in compare(rows,yesterday,{})], [4,-2,0,None])

    def test_repository_metadata(self):
        self.assertEqual(tracker.metadata({}), dict(forks=None, license=None, topics=[]))
        self.assertIsNone(tracker.metadata(dict(license={"spdx_id":"NOASSERTION"}))["license"])
        data = tracker.metadata(dict(license={"spdx_id":"MIT"}, forks_count=0, topics=["ai"]))
        self.assertEqual(data, dict(forks=0, license="MIT", topics=["ai"]))

    def test_missing_data(self):
        for result in [{}, {"items":[]}, {"items":[{}], "incomplete_results":True}]:
            with self.assertRaises(ValueError):
                extract(result)

    def test_private_and_invalid_names(self):
        repo = dict(id=1, full_name="user/repo", stargazers_count=10,
                    language=None, description=None, created_at="2026-01-01T00:00:00Z")
        rows = extract({"items": [repo, dict(repo, private=True), dict(repo, full_name="user/..")]})
        self.assertEqual([row["name"] for row in rows], ["user/repo"])

    def test_gap_and_safe_rendering(self):
        with TemporaryDirectory() as folder:
            directory = Path(folder)
            paths = []
            for day in ["2026-01-01", "2026-01-03"]:
                path = directory / (day + ".json")
                row = dict(id=1, name="a/b", stars=12, description="</script><script>bad()")
                tracker.save(path, json.dumps(dict(rows=[row], time=day)))
                paths.append(path)
            out = directory / "index.html"
            with patch.object(tracker, "DATA", directory), patch.object(tracker, "PAGE", out):
                tracker.render(paths, {})
            html = out.read_text(encoding="utf-8")
            self.assertEqual(html.count('"delta":null'), 2)
            self.assertNotIn("</script><script>bad()", html)
            self.assertNotIn("__HISTORY__", html)


if __name__ == "__main__":
    unittest.main()
