from datetime import date, datetime, timedelta
from unittest import TestCase
from unittest.mock import patch

import coding
from systems import additions, scenarios


class IndustryTests(TestCase):
    def test_scenarios_reference_distinct_tracked_projects(self):
        stages, projects = coding.catalog()
        slugs = {'weekly', 'industry'}
        self.assertIn('行业应用', stages)
        for group in scenarios():
            self.assertGreaterEqual(len(group['cases']), 2)
            self.assertIn(group['topic'], coding.SIGNALS)
            for case in group['cases']:
                self.assertNotIn(case['slug'], slugs)
                slugs.add(case['slug'])
                self.assertEqual(len(set(case['refs'])), 4)
                self.assertTrue(all(n in projects for n in case['refs']))
                self.assertTrue(all(case.values()))

    def test_baseline_and_first_seen_survive_disappearance(self):
        day = date(2026, 12, 22)
        data = {'items': [dict(id=1)]}
        delta = additions(data, [dict(id=1), dict(id=2)], day)
        self.assertEqual(delta['recent'], [dict(id=2, added=str(day))])
        delta = additions(delta, [dict(id=2, stars=55)], day)
        self.assertEqual(delta['recent'][0]['stars'], 55)
        delta = additions(delta, [], day+timedelta(days=6))
        self.assertEqual(delta['recent'][0]['added'], str(day))
        delta = additions(delta, [dict(id=2)], day+timedelta(days=7))
        self.assertEqual(delta['recent'], [])
        self.assertEqual(delta['seen'], [1, 2])

    @patch('coding.catalog', return_value=({}, {'demo/app': ('项目', '行业应用', '说明')}))
    def test_all_sectors_rotate_and_search_budget_is_bounded(self, _):
        from urllib.parse import parse_qs, urlsplit
        def get(url):
            if url.startswith('repos/'):
                return dict(id=1, full_name='demo/app', pushed_at='2026-01-01',
                            created_at='2026-01-01', language='Python',
                            description='demo', stargazers_count=10)
            queries.add(parse_qs(urlsplit(url).query)['q'][0].split()[0].split(':')[1])
            return {'items': []}
        all_topics = set()
        for i in range(7):
            queries = set()
            coding.collect(datetime(2026, 12, 22)+timedelta(days=i), {}, get)
            self.assertLessEqual(len(queries), 10)
            all_topics.update(queries)
        self.assertEqual(all_topics, set(coding.SIGNALS))
