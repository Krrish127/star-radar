import json
from datetime import datetime, timezone
from pathlib import Path
import tempfile
import unittest
from unittest.mock import Mock

from refresh_plan import plan


class DailyCheckTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        (self.root / "history").mkdir()
        self.now = datetime(2026, 12, 22, 0, 47, tzinfo=timezone.utc)
        self.live = Mock(return_value=True)
        self.snapshot = self.root / "history/2026-12-22.json"
        self.news = self.root / "news.json"
        stamp = "2026-12-22T08:18+08:00"
        self.snapshot.write_text(json.dumps(dict(time=stamp, rows=[{}])))
        self.news.write_text(json.dumps(dict(checked=stamp, articles=[{}])))

    def test_missing_snapshot_recollects(self):
        self.snapshot.unlink()
        self.assertEqual(plan(self.now, self.root, self.live), "collect")
        self.live.assert_not_called()

    def test_yesterdays_news_or_early_data_recollects(self):
        for checked in ["2026-12-21T17:00+08:00", "2026-12-22T07:59+08:00"]:
            self.news.write_text(json.dumps(dict(checked=checked, articles=[{}])))
            self.assertEqual(plan(self.now, self.root, self.live), "collect")
        self.live.assert_not_called()

    def test_existing_data_missing_on_site_only_republishes(self):
        self.live.return_value = False
        self.assertEqual(plan(self.now, self.root, self.live), "publish")
        self.live.assert_called_once_with(self.root / "index.html")

    def test_matching_live_page_skips_repeated_trigger(self):
        self.assertEqual(plan(self.now, self.root, self.live), "skip")
        self.live.assert_called_once_with(self.root / "index.html")

    def test_late_trigger_does_not_run_before_todays_window(self):
        self.snapshot.unlink()
        now = self.now.replace(minute=16)
        self.assertEqual(plan(now, self.root, self.live), "skip")
        self.assertEqual(plan(now.replace(minute=17), self.root, self.live), "collect")
