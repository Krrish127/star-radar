from datetime import date, timedelta
from unittest import TestCase

from coding import catalog
from components import components, scheduled_seeds
from systems import additions, scenarios


class ComponentTests(TestCase):
    def test_all_cases_have_component_guides(self):
        areas = components()
        cases = {s['slug'] for g in scenarios() for s in g['cases']}
        self.assertEqual(cases, {c for a in areas for c in a['cases']})
        self.assertEqual(len(areas), len({a['title'] for a in areas}))
        for slug in cases:
            self.assertGreaterEqual(sum(slug in a['cases'] for a in areas), 5, slug)
        _, seeds = catalog()
        for area in areas:
            self.assertTrue(area['tip'] and area['check'] and area['family'])
            self.assertTrue(2 <= len(area['options']) <= 3)
            names = [o['name'] for o in area['options']]
            self.assertEqual(len(set(names)), len(names))
            self.assertTrue(set(names) <= seeds.keys())
            for option in area['options']:
                self.assertTrue(option['note'] and all(option['stack']))
        self.assertEqual(seeds['exceljs/exceljs'][1], '表格与报表')

    def test_rotation_preserves_daily_watchlist(self):
        day = date(2026, 12, 22)
        _, seeds = catalog()
        original = {k for k, v in seeds.items() if v[1] != '行业组件'}
        old = {k.lower(): dict(asOf=str(day)) for k in seeds}
        refreshed = set()
        for i in range(4):
            scheduled = set(scheduled_seeds(seeds, old, day+timedelta(days=i)))
            self.assertTrue(original <= scheduled)
            self.assertFalse(refreshed & (scheduled-original))
            refreshed |= scheduled-original
        self.assertEqual(refreshed, seeds.keys()-original)
        self.assertEqual(set(scheduled_seeds(seeds, {}, day)), seeds.keys())
        self.assertEqual(set(scheduled_seeds(seeds, old, day+timedelta(days=4))), seeds.keys())

    def test_rollover_does_not_duplicate_existing_candidates(self):
        today = date(2026, 12, 22)
        before = {'items': [dict(id=10, topic='form-builder')]}
        rows = [dict(id=10, topic=''), dict(id=11, topic='')]
        first = additions(before, rows, today)
        again = additions(first, rows, today+timedelta(days=4))
        self.assertEqual([r['id'] for r in again['recent']], [11])
        self.assertEqual(again['recent'][0]['added'], str(today))
