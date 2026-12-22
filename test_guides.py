import ast
import json
import subprocess
from unittest import TestCase
from components import components
from guides import ROOT, integration_guides, fingerprint


class GuideTests(TestCase):
    def test_complete_entries(self):
        entries = integration_guides()
        self.assertEqual(set(entries), {o['name'] for c in components() for o in c['options']})
        for name, guide in entries.items():
            with self.subTest(repo=name):
                for key in ('code', 'install', 'api', 'expected', 'note', 'setup'):
                    self.assertTrue(guide[key].strip())
                self.assertNotIn('~~~', guide['code'])
                if guide['language'] == 'python':
                    ast.parse(guide['code'])
                if guide['language'] == 'sh':
                    subprocess.run(['sh','-n'], input=guide['code'], text=True, check=True)
                if guide['install'].startswith(('docker ', 'npm ', 'python ', 'go ', 'dotnet ')):
                    subprocess.run(['sh','-n'], input=guide['install'], text=True, check=True)

    def test_recorded_checks_match_code(self):
        entries = integration_guides()
        records = json.loads((ROOT/'guide_checks.json').read_text())
        self.assertEqual(set(records), {k for k,v in entries.items() if v['tested']})
        for name in records:
            self.assertIn('@' if entries[name]['env']!='Python' else '==', entries[name]['install'])
        self.assertNotEqual(fingerprint('Node','pkg','v1'),fingerprint('Node','pkg','v2'))
