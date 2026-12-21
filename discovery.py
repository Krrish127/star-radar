"""Collect small, recently updated projects separately from the main leaderboard."""
from datetime import timedelta
import re
import subprocess

RANGES = ((10, 79), (80, 499))
PROMOTION = re.compile(
    r"crack(ed)?\b|keygen|serial key|free download|activator|quota rotation|anti[- ]ban|bypass|"
    r"破解器|激活码|免激活|免登录|反封|防封|代理池|proxyip|翻墙|赌场|博彩|"
    r"nsfw|uncensored|porn|exploit kit|temporary root|root apk|kernel[s]u|提权|stealer|ransomware|malware|girlfriend|"
    r"\bairdrops?\b|\bcasino\b", re.I
)


def select(items, excluded, day, extract):
    results = []
    seen = set(excluded)
    for repo in items:
        description = (repo.get("description") or "").strip()
        license_id = (repo.get("license") or {}).get("spdx_id")
        name = repo.get("full_name", "")
        if (not license_id or license_id in ("NOASSERTION", "NONE")
                or not repo.get("language") or not description or not name
                or repo.get("fork") or repo.get("archived") or repo.get("disabled")
                or repo.get("private") or not repo.get("size")
                or not 10 <= repo.get("stargazers_count", 0) <= 499
                or not str(day - timedelta(days=7)) < repo.get("created_at", "")[:10] <= str(day)
                or PROMOTION.search(name + " " + description) or repo.get("id") in seen):
            continue
        try:
            row = extract({"items": [repo]})[0]
        except (ValueError, KeyError, TypeError):
            continue
        seen.add(row["id"])
        row.update(license=license_id, forks=repo.get("forks_count", 0),
                   topics=repo.get("topics", [])[:10], description=description[:350])
        results.append(row)
    return results


def collect(day, ranked, fetch, extract):
    candidates, missing = [], []
    for low, high in RANGES:
        try:
            response = fetch(day, stars=f"{low}..{high}", sort="updated", limit=60)
            if response.get("incomplete_results") or not response.get("items"):
                raise ValueError("empty search")
            candidates.extend(response["items"])
        except (OSError, ValueError, subprocess.CalledProcessError):
            missing.append(f"{low}–{high}")
    return select(candidates, {r["id"] for r in ranked}, day, extract), missing
