"""Decide whether to collect, publish the saved snapshot, or skip a daily check."""
from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import subprocess

BEIJING = timezone(timedelta(hours=8))


def plan(now, root, live_matches):
    now = now.astimezone(BEIJING)
    # A very late trigger from yesterday must not use the previous UTC search day.
    if (now.hour, now.minute) < (8, 17):
        return "skip"
    day = now.date().isoformat()
    try:
        snapshot = json.loads((root / "history" / (day + ".json")).read_text(encoding="utf-8"))
        news = json.loads((root / "news.json").read_text(encoding="utf-8"))
        for stamp in (snapshot["time"], news["checked"]):
            when = datetime.fromisoformat(stamp).astimezone(BEIJING)
            if when.date() != now.date() or when.hour < 8 or when > now:
                return "collect"
        if not snapshot["rows"] or not news["articles"]:
            return "collect"
    except (OSError, ValueError, KeyError, TypeError):
        return "collect"
    return "skip" if live_matches(root / "index.html") else "publish"


def live_matches(page):
    owner, repo = os.environ["GITHUB_REPOSITORY"].split("/")
    path = "" if repo.lower() == owner.lower() + ".github.io" else repo + "/"
    url = f"https://{owner.lower()}.github.io/{path}?check={os.environ['GITHUB_RUN_ID']}"
    try:
        deployed = subprocess.check_output([
            "/usr/bin/curl", "-qfsSL", "--compressed", "--proto", "=https",
            "--max-time", "15", "--retry", "1", url])
        return deployed == page.read_bytes()
    except (OSError, subprocess.CalledProcessError):
        return False


if __name__ == "__main__":
    action = plan(datetime.now(BEIJING), Path.cwd(), live_matches)
    print("Daily check:", action)
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as out:
        print("action=" + action, file=out)
