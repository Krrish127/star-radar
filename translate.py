"""Optional local CPU translation. No network calls or credentials in this module."""
import hashlib
from pathlib import Path
import re
import sys
import tempfile
import zipfile

import json

SHA256 = '433e7c4f034d87fbe2353161e05f18646d7999452f801a4e1f0378522b9850ab'


def key(text):
    return hashlib.sha256(text.encode()).hexdigest()


def eligible(text):
    return (10 <= len(text) <= 400 and not re.search(r'[\u3040-\u9fff\uac00-\ud7af]', text)
            and len(re.findall('[a-zA-Z]{2,}', text)) >= 3
            and not re.search(r'https?://|www\.', text, re.I))


def acceptable(text, result):
    return (3 <= len(result) <= min(400, len(text)*2)
            and len(re.findall('[\u4e00-\u9fff]', result)) >= 3
            and not result.endswith((',', '，', '、', ':', '：', '—'))
            and len(result) >= len(text)*0.26
            and all(word not in text.lower() or term in result for word, term in
                    [('latency', '延迟'), ('agent', '代理'), ('multimodal', '多模态'),
                     ('generative', '生成'), ('token', '令牌'), ('orchestration', '编排')])
            and not re.search(r'(..+?)\1{3,}|https?://|<unk>|[<>]', result)
            and re.findall('[0-9]+', text) == re.findall('[0-9]+', result))


def pending():
    from tracker import DATA, ROOT, read
    latest = read(max(DATA.glob('????-??-??.json')), {})
    notes = read(ROOT/'notes.json', {})
    titles = read(ROOT/'headlines.json', {})
    from digest import build
    snapshot = read(ROOT/'news.json', {})
    if snapshot:
        for story in build(snapshot, titles, read(ROOT/'readings.json', {}))['picks']:
            if not story['note']:
                yield story['title']
                yield from story.get('excerpt', [])
    for row in read(ROOT/'coding.json', {}).get('items', []):
        if not row['summary'] and not notes.get(row['name']):
            yield row['description']
    for row in latest['rows'] + latest.get('picks', []):
        if not notes.get(row['name']):
            yield row['description']
    for article in snapshot.get('articles', []):
        if not titles.get(article['url']):
            yield article['title']


def translate_batch(archive, texts):
    import ctranslate2
    import sentencepiece
    if hashlib.sha256(archive.read_bytes()).hexdigest() != SHA256:
        raise ValueError('翻译模型校验失败')
    with tempfile.TemporaryDirectory() as folder, zipfile.ZipFile(archive) as package:
        prefix = 'translate-en_zh-1_9/'
        for name in ('sentencepiece.model', 'model/config.json', 'model/model.bin', 'model/shared_vocabulary.json'):
            package.extract(prefix + name, folder)
        path = Path(folder)/prefix
        tokenizer = sentencepiece.SentencePieceProcessor(model_file=str(path/'sentencepiece.model'))
        engine = ctranslate2.Translator(str(path/'model'), device='cpu', compute_type='int8', intra_threads=3)
        batches = engine.translate_batch(tokenizer.encode([t.replace('’', "'").replace("—", "-") for t in texts], out_type=str), beam_size=3,
                                         max_batch_size=8, max_decoding_length=256,
                                         repetition_penalty=1.1)
        return [''.join(batch.hypotheses[0]).replace('▁', ' ').strip() for batch in batches]


def main(archive):
    from tracker import ROOT, read, save
    path = ROOT/'translations.json'
    cache = read(path, {})
    texts = list(dict.fromkeys(t for t in pending() if eligible(t) and key(t) not in cache))[:100]
    if not texts:
        return
    count = 0
    for text, result in zip(texts, translate_batch(archive, texts)):
        valid = acceptable(text, result)
        count += int(valid)
        cache[key(text)] = result if valid else ''
    print('翻译候选', len(texts), '新缓存', count)
    save(path, json.dumps(cache, ensure_ascii=False, indent=2)+'\n')


if __name__ == '__main__':
    main(Path(sys.argv[1]))
