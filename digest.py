"""Select the previous Beijing calendar week using only the saved snapshot."""
from collections import Counter
from datetime import date, timedelta
import re

# Reading prompts are general questions, never generated claims about a source.
TOPICS = {
    "模型发布": (r"deepseek|gemini [0-9]|gpt[- ]?\d|模型发布|大模型|发布.*模型|introducing|new model|开源模型",
               "模型升级会影响现有应用吗？", "用同一组输入对比两版输出，记录准确率、等待时间和单次成本。"),
    "开发工具": (r"copilot|qwen code|coding|developer|github|开发者|编程|claude code|codex|sdk",
               "新功能能省下多少开发时间？", "选一个有现成测试的小任务，比较升级前后的耗时和手动修改次数。"),
    "安全治理": (r"safety|security|oversight|privacy|regulat|guardrails|安全|监管|隐私|权限|风险",
               "谁有权执行操作，出错后谁能撤销？", "查看默认授权范围，确认敏感操作是否需要批准，以及是否有可查的操作记录。"),
    "研究进展": (r"research|science|scientist|evaluation|benchmark|论文|研究|评测",
               "论文结论能用到你的场景吗？", "先核对数据集和对照方法，再找一个作者报告的失败案例。预印本可能尚未经过同行评议。"),
    "智能体": (r"agent|智能体|自动执行|工具调用",
              "智能体能独立完成哪些步骤？", "把任务拆成读取、判断和执行三步，找出需要人工确认的节点。"),
    "多模态": (r"video|speech|voice|audio|image|multimodal|视频|图像|语音|多模态",
              "演示中的输入条件与你的使用环境一致吗？", "用一组不含个人信息的样例，测试噪声、遮挡或中途打断的影响。"),
    "产业动态": (r"funding|acqui|billion|million|chip|invest|融资|收购|芯片|投资",
               "这件事会改变产品的成本或可用性吗？", "对照公司公告，区分已经落地的变化、计划和媒体推测。"),
    "产品应用": (r".", "普通用户现在能用到哪些功能？", "核对地区、设备和套餐限制，留意预览版与正式版的差别。"),
}


def topic(item):
    if item["source"] == "arXiv":
        return "研究进展"
    return next(name for name, (pattern, _, _) in TOPICS.items() if re.search(pattern, item["title"], re.I))


def build(snapshot, translations, notes):
    end = date.fromisoformat(snapshot["checked"][:10])
    end -= timedelta(days=end.weekday() + 1)
    start = end - timedelta(days=6)
    articles, week = [], []
    for raw in snapshot["articles"]:
        url = raw["url"]
        note = notes.get(url, {})
        item = dict(raw, zh=translations.get(url, ""), topic=note.get("topic") or topic(raw))
        articles.append(item)
        if start.isoformat() <= raw["date"][:10] <= end.isoformat():
            week.append(item)

    # Prefer annotated items, then distinct subjects, publishers and release news.
    picks, sources, subjects, seen = [], Counter(), Counter(), set()
    def score(a):
        headline = a["title"]
        return (a["url"] in notes, not subjects[a["topic"]], not sources[a["source"]],
                a["source"] in ("DeepSeek", "Qwen Code", "OpenAI", "GitHub", "Google AI"),
                bool(re.search(r"发布|开源|更新|introducing|launch|release", headline, re.I)),
                a["date"])

    while week and len(picks) < 5:
        item = max(week, key=score)
        week.remove(item)
        key = re.sub(r"\W", "", item["title"].lower())
        if key in seen or sources[item["source"]] >= 2:
            continue
        seen.add(key)
        sources[item["source"]] += 1
        subjects[item["topic"]] += 1
        note = notes.get(item["url"])
        _, question, action = TOPICS[item["topic"]]
        picks.append(dict(item, note=note, question=question, action=action))
    return dict(checked=snapshot["checked"], failed=snapshot["failed"], articles=articles,
                start=start.isoformat(), end=end.isoformat(), picks=picks)
