"""Write data/events.json and data/news.json from scripts/browser_grab.js output.

Johns Hopkins websites refuse requests from GitHub's servers, so the daily GitHub Action
cannot refresh events and news. A browser on a normal connection can; this script takes
what it saved.  Usage: python3 scripts/import_browser_grab.py grab.json
"""
import json, sys, datetime as dt
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
g = json.loads(Path(sys.argv[1]).read_text())
if g.get("sha256"):
    import hashlib
    body = json.dumps({"events": g["events"], "news": g["news"]}, separators=(",", ":"), ensure_ascii=False)
    if hashlib.sha256(body.encode()).hexdigest() != g["sha256"]:
        sys.exit("copy does not match what the browser saw (sha256 differs); nothing written")
    print("sha256 ok")
now = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
today = dt.date.today().isoformat()
changed = []

ev = [e for e in g.get("events", []) if e.get("url") and e.get("start") and e.get("end", "")[:10] >= today]
if ev:
    ev.sort(key=lambda e: e["start"])
    p = DATA / "events.json"
    old = json.loads(p.read_text()) if p.exists() else {}
    if old.get("events") != ev:
        p.write_text(json.dumps({"source": "JHU Office of Climate & Sustainability calendar", "source_url": "https://sustainability.jhu.edu/events/",
                                 "updated": now, "events": ev}, indent=1, ensure_ascii=False))
        changed.append(f"events {len(ev)}")

nw = [n for n in g.get("news", []) if n.get("url") and n.get("title") and n.get("date")]
if nw:
    p = DATA / "news.json"
    cur = json.loads(p.read_text())
    seen, merged = set(), []
    for i in sorted(nw + cur["items"], key=lambda x: x.get("date", ""), reverse=True):
        if "/tags/" in i["url"] or i["url"] in seen:
            continue
        seen.add(i["url"])
        merged.append(i)
    merged = merged[:14]
    if merged != cur["items"]:
        p.write_text(json.dumps({"updated": now, "items": merged}, indent=1, ensure_ascii=False))
        changed.append(f"news {len(merged)}")

print("changed:", ", ".join(changed) if changed else "nothing")
