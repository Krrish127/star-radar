import unittest
from unittest.mock import patch
from datetime import datetime
import brief
import digest
import news
from translate import key


class BriefTests(unittest.TestCase):
    def test_excerpt_cleanup_and_limits(self):
        html = """<script>Untrusted script with a long sentence.</script>
        <p>IT之家 12 月 21 日消息，开发工具新增批量导入和预览功能。可以在提交前预览每一项变动。</p>
        <p>点击查看 https://example.org</p><p>还有一句内容也应该被限制在列表之外。</p>"""
        self.assertEqual(brief.extract(html, '测试'), ['开发工具新增批量导入和预览功能。', '可以在提交前预览每一项变动。'])
        self.assertEqual(brief.extract('<b>Title repeated verbatim</b>', 'Title repeated verbatim'), [])
        self.assertEqual(brief.extract('arXiv:123 Announce Type: new\nAbstract: We tested three new models.', 'Test'),
                         ['We tested three new models.'])

    def test_data_source_and_fallback(self):
        lead = 'We added support for testing.'
        story = dict(note=None, excerpt=[lead])
        self.assertEqual(brief.summarize(story, {})['label'], '原文摘录')
        result = brief.summarize(story, {key(lead):'新增测试支持。'})
        self.assertEqual(result['lead'], '新增测试支持。')
        self.assertEqual(result['original'], [lead])
        self.assertEqual(brief.summarize(dict(note=None), {})['label'], '仅有标题')
        note = dict(event='专题摘要', points=['第一条'])
        self.assertEqual(brief.summarize(dict(story,note=note), {})['points'], note['points'])

    def test_release_below_twelfth_is_still_selectable(self):
        records = [dict(source='OpenAI', url=f'https://openai.com/business/customer-stories/{i}',
                        title=f'Customer {i}', date='2026-12-18') for i in range(16)]
        records.append(dict(source='OpenAI', title='Meet Skydive', url='https://openai.com/index/meet-skydive',
                            date='2026-12-15', excerpt=['A new computer interface.']))
        def feed(src):
            if src=='OpenAI':
                return records
            return [dict(r,source=src,url=f'{src}/{i}') for i,r in enumerate(records[:16])]
        with patch.object(news,'fetch',side_effect=feed):
            data=news.refresh([],datetime(2026,12,21,tzinfo=news.CST))
        self.assertEqual(sum(a['source']=='IT之家' for a in data['articles']),12)
        result=digest.build(data, {}, {})
        self.assertEqual(result['picks'][0]['title'],'Meet Skydive')
        self.assertIn('excerpt',result['picks'][0])
        self.assertTrue(all('excerpt' not in a for a in result['articles']))

    def test_no_cross_section_contamination(self):
        markup = '<h2 id="date">时间: 2026-12-14</h2><h3 id="a">A</h3><p>第一款工具增加了可视化预览按钮。</p><h3 id="b">B</h3>'
        a,b=news.parse("DeepSeek",markup.encode())
        self.assertEqual(a['excerpt'],['第一款工具增加了可视化预览按钮。'])
        self.assertNotIn('excerpt',b)
