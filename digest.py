"""Score headlines and select last week’s stories from the public snapshot."""
from collections import Counter
from datetime import date, timedelta
import re

# Reading prompts are general questions, never generated claims about a source.
TOPICS = {
    "模型发布": (r"deepseek|gemini [0-9]|gpt[- ]?\d|模型发布|大模型|发布.*模型|new model|开源模型|real.time ai model|embeddinggemma",
               "模型升级会影响现有应用吗？", "用同一组输入对比两版输出，记录准确率、等待时间和单次成本。"),
    "开发工具": (r"copilot|qwen code|coding|developer|github|开发者|编程|claude code|codex|sdk",
               "新功能能省下多少开发时间？", "选一个有现成测试的小任务，比较升级前后的耗时和手动修改次数。"),
    "安全治理": (r"safety|security|oversight|privacy|regulat|guardrails|export controls|cyber defense|election|安全|监管|隐私|权限|风险",
               "谁有权执行操作，出错后谁能撤销？", "查看默认授权范围，确认敏感操作是否需要批准，以及是否有可查的操作记录。"),
    "研究进展": (r"research|science|scientist|evaluation|benchmark|inference|论文|研究|评测|推理",
               "论文结论能用到你的场景吗？", "先核对数据集和对照方法，再找一个作者报告的失败案例。预印本可能尚未经过同行评议。"),
    "智能体": (r"agent|智能体|自动执行|工具调用|computer use",
              "智能体能独立完成哪些步骤？", "把任务拆成读取、判断和执行三步，找出需要人工确认的节点。"),
    "多模态": (r"video|speech|voice|audio|image|multimodal|视频|图像|语音|多模态",
              "演示中的输入条件与你的使用环境一致吗？", "用一组不含个人信息的样例，测试噪声、遮挡或中途打断的影响。"),
    "产业动态": (r"funding|acqui|billion|million|chip|invest|融资|收购|芯片|投资",
               "这件事会改变产品的成本或可用性吗？", "对照公司公告，区分已经落地的变化、计划和媒体推测。"),
    "产品应用": (r".", "普通用户现在能用到哪些功能？", "核对地区、设备和套餐限制，留意预览版与正式版的差别。"),
}


OFFICIAL = {"DeepSeek", "Qwen Code", "OpenAI", "GitHub", "Google AI"}
NOISE = re.compile(
    r"优惠券|预售|订金|预订|车型|座舱|国行版|爆料|网传|曝光|传闻|降智|^曝|游戏机|仿制|重制|老游戏|民调|留存跑出|"
    r"\b(sponsored|snl|advertorial|astrology|celebrity|rumou?rs?|giveaway|deals?|marketing|podcast|roundup)\b|"
    r"节目结尾|娱乐节目|限时折扣|优惠价|有奖转发|营销案例|影片|电影|游戏行业|恐慌|末日", re.I)
TECH = re.compile(
    r"智能体|编程|开源|开发者|模型|推理|训练|评测|基准|安全|监管|隐私|芯片|工具调用|多模态|"
    r"\b(llms?|gpt|copilot|codex|gemini|claude|agents?|agentic|models?|reasoning|inference|evals?|"
    r"benchmarks?|training|multimodal|developer|research|coding|api|sdk|safety|regulation|privacy|"
    r"security|oversight|governance|chips?|open.source|computer use|speech|generative)\b", re.I)
RELEASE = re.compile(r"开源|发布|推出|上线|开放(?!合作)|更新|\b(meet|introducing|announcing|launch\w*|releas\w*|preview|open.source)\b", re.I)


def signals(item, checked, annotated):
    """Use only source and headline signals. A score is not a fact check."""
    title, source = item["title"], item["source"]
    text = title + " " + item["zh"]
    kind = "官方动态" if source in OFFICIAL else "论文预印本" if source == "arXiv" else "媒体报道"
    key = re.sub(r"[\W_]", "", title.casefold())
    if source == "Qwen Code":
        key = "qwen-code-release"
    if "/customer-stories/" in item["url"] or NOISE.search(text):
        return dict(kind=kind, priority=0, event=key)
    technical = bool(TECH.search(text))
    release = bool(RELEASE.search(text))
    if not (annotated or technical or (release and source in OFFICIAL)):
        return dict(kind=kind, priority=0, event=key)
    if re.search(r"开源|open.source", text, re.I) and technical and source != "arXiv":
        weight, why = 39, "开源动态"
    elif annotated:
        weight, why = 34, "附专题解读"
    elif source == "Qwen Code":
        weight, why = 14, "工具版本更新"
    elif source == "arXiv":
        weight, why = 16, "研究进展"
    elif source in OFFICIAL and re.match(r"^(meet |introducing |announcing )", title, re.I):
        weight, why = 36, "官方发布"
    elif release and technical:
        weight, why = 32, "技术发布"
    elif technical:
        weight, why = 22, "技术与行业动态"
    else:
        weight, why = 12, "产品更新"
    # Freshness has a three-day half-life, anchored to collection, not the reader's clock.
    day = date.fromisoformat(checked[:10])
    age = max(0, (day - date.fromisoformat(item["date"][:10])).days)
    priority = weight + (10 if source in OFFICIAL else 0) + round(32 * 2**(-age/3), 2)
    return dict(kind=kind, priority=priority, why=why, event=key)


def same_event(a, b):
    if a["event"] == b["event"]:
        return True
    # Catch a paper and coverage of the same newly named system on the same day.
    if a["date"][:10] == b["date"][:10] and a["source"] != b["source"]:
        def names(x):
            return set(re.findall(r"(?<![a-zA-Z])[A-Z]{4,}(?![a-zA-Z])", x["title"])) - {
                "NVIDIA", "LLMS", "JSON", "HTML", "HTTP", "GPU", "CUDA", "IEEE", "ICML"}
        if names(a) & names(b) and "arXiv" in (a["source"], b["source"]):
            return True
    # Near-identical headlines, including ones with a publisher prefix/suffix.
    if min(len(a["event"]), len(b["event"])) < 14:
        return False
    x, y = a["_grams"], b["_grams"]
    return len(x & y) >= .82 * min(len(x), len(y))


def mark_duplicates(articles):
    # Resolve duplicates before per-reader topic boosts.
    kept = []
    for item in sorted(articles, key=lambda a: (a["priority"], a["date"]), reverse=True):
        if not item["priority"]:
            continue
        key = item["event"]
        item["_grams"] = {key[i:i+3] for i in range(len(key)-2)}
        if any(same_event(item, prior) for prior in kept):
            item["priority"] = 0
        else:
            kept.append(item)
    for item in articles:
        item.pop("_grams", None)
        del item["event"]


def topic(item):
    if item["source"] == "arXiv":
        return "研究进展"
    if item["source"] == "Qwen Code":
        return "开发工具"
    if re.search(r"scientists?|论文|科学家|模型评测", item["title"], re.I):
        return "研究进展"
    if re.search(r"智能体框架|computer agent", item["title"], re.I):
        return "智能体"
    return next(name for name, (pattern, _, _) in TOPICS.items() if re.search(pattern, item["title"], re.I))


def build(snapshot, translations, notes):
    end = date.fromisoformat(snapshot["checked"][:10])
    end -= timedelta(days=end.weekday() + 1)
    start = end - timedelta(days=6)
    articles = []
    for raw in snapshot["articles"]:
        url = raw["url"]
        note = notes.get(url, {})
        zh = translations.get(url, "")
        item = dict(raw, zh=zh, topic=note.get("topic") or topic(dict(raw, title=raw["title"]+" "+zh)))
        item.update(signals(item, snapshot["checked"], bool(note)))
        if note:
            item["priority"] += 8 * (note.get("stars", 3) - 3) if item["priority"] else 0
        articles.append(item)
    # A new week's releases must not displace the last week's stories.
    week = [dict(a) for a in articles if start.isoformat() <= a["date"][:10] <= end.isoformat()]
    for a in articles:
        a.pop("excerpt", None)
    mark_duplicates(articles)
    mark_duplicates(week)
    week = [a for a in week if a["priority"]]

    # Prefer annotated items, then distinct subjects, publishers and release news.
    picks, sources, subjects = [], Counter(), Counter()
    def score(a):
        return (a["url"] in notes, notes.get(a["url"], {}).get("stars", 0),
                bool(a.get("excerpt")), not subjects[a["topic"]], not sources[a["source"]],
                a["priority"], a["date"])

    while week and len(picks) < 5:
        item = max(week, key=score)
        week.remove(item)
        if sources[item["source"]] >= 2:
            continue
        sources[item["source"]] += 1
        subjects[item["topic"]] += 1
        note = notes.get(item["url"])
        _, question, action = TOPICS[item["topic"]]
        rating = note.get("stars", 4) if note else (5 if item["priority"] >= 58 else 4 if item["priority"] >= 42 else 3)
        picks.append(dict(item, note=note, stars=rating, question=question, action=action))
    return dict(topics=list(TOPICS), checked=snapshot["checked"], failed=snapshot["failed"], articles=articles,
                start=start.isoformat(), end=end.isoformat(), picks=picks)
