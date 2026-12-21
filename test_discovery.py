from datetime import date
import unittest
from unittest.mock import Mock

from discovery import collect, select
from tracker import extract

TODAY = date(2026, 12, 21)


def repo(n, **changes):
    data = dict(id=n, full_name=f"owner/sample-{n}", description="Sample repo",
                created_at="2026-12-15T00:00:00Z", language="Python",
                stargazers_count=10, size=200, license={"spdx_id": "MIT"})
    data.update(changes)
    return data


class DiscoveryTests(unittest.TestCase):
    def test_boundaries_and_duplicates(self):
        items = [repo(1), repo(1), repo(2), repo(3, stargazers_count=9),
                 repo(4, stargazers_count=499), repo(5, stargazers_count=500),
                 repo(6, created_at="2026-12-14T23:59:59Z")]
        self.assertEqual([r["id"] for r in select(items, {2}, TODAY, extract)], [1, 4])

    def test_filter(self):
        for change in [dict(archived=True), dict(fork=True), dict(private=True),
                       dict(language=None), dict(license=None), dict(size=0),
                       dict(license={"spdx_id":"NOASSERTION"}),
                       dict(description="temporary root APK"), dict(description="Free download keygen")]:
            self.assertFalse(select([repo(1, **change)], set(), TODAY, extract))

    def test_partial_failure(self):
        fetch = Mock(side_effect=[OSError(), {"items":[repo(4, stargazers_count=120)]}])
        rows, missing = collect(TODAY, [], fetch, extract)
        self.assertEqual(missing, ["10–79"])
        self.assertEqual(rows[0]["id"], 4)
