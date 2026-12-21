import unittest
from unittest.mock import patch
from pathlib import Path
from tempfile import TemporaryDirectory
import tracker
import translate


class GrowthTests(unittest.TestCase):
    def test_samples_keep_first_and_bound_size(self):
        def sample(m):
            return dict(time=f'2026-12-21T09:{m:02d}+08:00', rows=[dict(id=1, stars=10+m)],
                        picks=[dict(id=2, stars=5+m)])
        prev = sample(0)
        for m in range(1, 18):
            current = sample(m)
            tracker.preserve_samples(current, prev)
            prev = current
        self.assertEqual(len(current['samples']), 11)
        self.assertEqual(current['samples'][0]['stars'], {'1': 10, '2': 5})
        self.assertEqual(current['samples'][-1]['stars']['1'], 26)
        same = sample(17)
        tracker.preserve_samples(same, current)
        self.assertEqual(same['samples'], current['samples'])

    def test_translation_filters(self):
        title = 'A new model for 2026'
        self.assertTrue(translate.eligible(title))
        self.assertFalse(translate.eligible('已有中文说明 sample project here'))
        self.assertTrue(translate.acceptable(title, '2026 年的新模型'))
        for invalid in ['2025 年的新模型', '2026 年的新模型，', '2026 年的新模型 https://test', 'hello']:
            self.assertFalse(translate.acceptable(title, invalid))

    def test_cache_keeps_rejected_and_accepted(self):
        texts = ['A new model for 2026', 'The second public model']
        with TemporaryDirectory() as folder, patch.object(tracker,'ROOT',Path(folder)), \
                patch.object(translate,'pending',return_value=texts*2), \
                patch.object(translate,'translate_batch',return_value=['2026 年的新模型', '']) as mt:
            translate.main(None)
            translate.main(None)
            mt.assert_called_once_with(None, texts)
            cache = tracker.read(Path(folder)/'translations.json', {})
            self.assertEqual(cache[translate.key(texts[0])], '2026 年的新模型')
            self.assertFalse(cache[translate.key(texts[1])])
