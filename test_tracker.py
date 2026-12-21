import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import tracker
from tracker import compare, extract

class TrackerTests(unittest.TestCase):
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
