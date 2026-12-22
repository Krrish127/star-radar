import unittest
from datetime import datetime
from unittest.mock import patch

import coding


def repo(**fields):
    return dict(dict(id=1, full_name='team/sample', description='Coding agent SDK',
                     created_at='2021-10-02', pushed_at='2026-12-21', language='Python',
                     size=20, license={'spdx_id': 'MIT'}, topics=['ai-sdk'], stargazers_count=55),
                **fields)


class CodingTest(unittest.TestCase):
    def test_catalog_coverage(self):
        tasks, seeds = coding.catalog()
        self.assertEqual(set(tasks), {item[1] for item in seeds.values()})
        self.assertEqual(set(coding.SIGNALS), set(coding.DAILY) | set(coding.ROTATION) | set(coding.INDUSTRIES))
        self.assertTrue(set(coding.ROTATION.values()) <= set(tasks))

    def test_only_regular_skill_files(self):
        tree = [dict(path=path, type='blob', mode='100644') for path in (
            'skills/.curated/playwright/SKILL.md', 'template/SKILL.md', 'demo-skill/SKILL.md',
            'a/../SKILL.md', 'folder/SKILL.md.txt', 'a?x/SKILL.md')]
        tree.append(dict(path='link/SKILL.md', type='blob', mode='120000'))
        self.assertEqual(coding.skill_paths(dict(tree=tree)), ['skills/.curated/playwright/SKILL.md'])
        with self.assertRaises(ValueError):
            coding.skill_paths(dict(tree=[], truncated=True))

    def test_filter_and_deduplicate(self):
        data = [repo(id=2, private=True), repo(id=3, archived=True), repo(id=4, license=None),
                repo(id=5, description='irrelevant'), repo(id=6, description='marketing SDK'),
                repo(id=7, fork=True), repo(id=8), repo()]
        rows = coding.discover('ai-sdk', 'SDK', 'Agent 编排', datetime.now().date(),
                               lambda _: dict(items=data), {8})
        self.assertEqual([r['id'] for r in rows], [1])
        self.assertEqual(rows[0]['created'], '2021-10-02')

    def test_skill_needs_real_file(self):
        item = repo(description='Frontend testing', topics=['agent-skills'])
        self.assertIsNone(coding.resource(item, 'Skill', '测试与评估', '', 'agent-skills',
                                          datetime.now().date(), lambda _: dict(tree=[])))

    @patch('coding.catalog', return_value=({}, {'team/sample': ('SDK', 'Agent 编排', '说明'),
                                              'team/down': ('项目', '代码生成', '说明')}))
    def test_keep_partial_data_with_original_dates(self, _):
        old = dict(id=2, name='team/down', topic='', asOf='2026-12-20')
        recent = dict(id=3, name='team/recent', topic='ai-sdk', asOf='2026-12-21')
        expired = dict(id=4, name='team/old', topic='ai-sdk', asOf='2026-12-01')
        def get(path):
            if path == 'repos/team/sample':
                return repo()
            raise OSError
        now = datetime(2026, 12, 22, 10)
        prior = dict(items=[old, recent, expired])
        result = coding.collect(now, prior, get)
        self.assertEqual(result['items'][1:], [old, recent])
        self.assertIn('team/down', result['missing'])
        self.assertIn('ai-sdk', result['missing'])
        with self.assertRaises(ValueError):
            coding.collect(now, prior, lambda _: get('down'))
