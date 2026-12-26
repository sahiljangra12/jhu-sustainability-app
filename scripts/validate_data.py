"""Checks every data file before it is published and records the result in data/status.json.

    python scripts/validate_data.py            check, write data/status.json
    python scripts/validate_data.py --restore  also put back the last committed copy of any file that fails

A failed refresh therefore never replaces good data with an empty or broken file. Standard library only.
"""
import datetime as dt, json, os, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
MD = (38.7, 39.8, -77.6, -76.0)  # Baltimore to Washington


def iso(s):
    s = str(s).replace("Z", "+00:00")
    return dt.datetime.fromisoformat(s)


def place(r, need=True):
    a, o = r.get("lat"), r.get("lon")
    if a is None and o is None and not need:
        return None
    if not (isinstance(a, (int, float)) and isinstance(o, (int, float)) and MD[0] <= a <= MD[1] and MD[2] <= o <= MD[3]):
        return "location outside the area"


def url(u):
    return None if str(u).startswith(("https://", "http://", "mailto:")) else "link is not a web address"


# file: (list key, fewest records expected, unique key, per-record check)
SPEC = {
    "buildings.json": ("buildings", 40, "id", lambda r: place(r, False) or (None if r.get("name") else "no name")),
    "covered_buildings.json": ("buildings", 5, None, lambda r: place(r)),
    "places.json": ("places", 100, "id", lambda r: place(r) or (None if r.get("cat") else "no category")),
    "events.json": ("events", 0, None, lambda r: (None if r.get("title") and iso(r["start"]) else "no title or date") or url(r.get("url"))),
    "campus_events.json": ("events", 0, None, lambda r: (None if r.get("t") and iso(r["s"]) else "no title or date") or url(r.get("u"))),
    "news.json": ("items", 1, "url", lambda r: (None if r.get("title") else "no title") or url(r.get("url"))),
    "institutional.json": ("metrics", 3, "id", lambda r: next((f"{p[0]}: value outside its range" for p in r["points"] if not (2000 <= p[0] <= 2035 and 0 <= p[1] <= (100 if r["unit"].startswith("%") else 1e4))), None) or (None if r.get("src") else "no source")),
    "registry.json": ("datasets", 10, "id", lambda r: next((f"no {k}" for k in ("name", "provider", "url", "units", "limits", "steps", "label") if not r.get(k)), None)),
}


def check(name, text):
    key, least, uniq, rule = SPEC[name]
    try:
        d = json.loads(text)
    except ValueError as e:
        return {"ok": False, "rows": 0, "notes": [f"Not valid JSON: {e}"]}
    rows = d.get(key) if isinstance(d, dict) else None
    if not isinstance(rows, list):
        return {"ok": False, "rows": 0, "notes": [f"No list named {key}"]}
    bad, notes = [], []
    for i, r in enumerate(rows):
        try:
            e = rule(r)
        except Exception as x:  # a malformed record is a finding, not a crash
            e = f"{type(x).__name__}: {x}"
        if e:
            bad.append(f"record {i + 1}: {e}")
    if uniq:
        ids = [r.get(uniq) for r in rows]
        if len(set(ids)) != len(ids):
            bad.append(f"{len(ids) - len(set(ids))} repeated {uniq}")
    ok = len(rows) >= least and not bad
    if len(rows) < least:
        notes.append(f"Only {len(rows)} records, expected at least {least}")
    return {"ok": ok, "rows": len(rows), "updated": d.get("updated") or d.get("built"), "notes": notes + bad[:5]}


def committed(name):
    r = subprocess.run(["git", "show", f"HEAD:data/{name}"], cwd=ROOT, capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None


def atomic(path, text):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, path)


def main(restore=False):
    now, files, failed = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), {}, []
    for name in SPEC:
        p = DATA / name
        r = check(name, p.read_text(encoding="utf-8")) if p.exists() else {"ok": False, "rows": 0, "notes": ["File is missing"]}
        old = committed(name) if restore else None
        shrunk = False
        if old and r["ok"]:
            was = check(name, old)
            shrunk = name in ("buildings.json", "places.json", "covered_buildings.json") and was["ok"] and r["rows"] < was["rows"] * 0.6
        if (not r["ok"] or shrunk) and old and check(name, old)["ok"]:
            why = "lost more than 40% of its records" if shrunk else "; ".join(r["notes"])
            atomic(p, old)
            r = {**check(name, old), "notes": [f"Last refresh was rejected ({why}). Showing the earlier copy"]}
        r["checked"] = now
        files[f"data/{name}"] = r
        if not r["ok"]:
            failed.append(name)
        print(("ok   " if r["ok"] else "FAIL ") + f"{name}: {r['rows']} records", *r["notes"], sep="  ")
    atomic(DATA / "status.json", json.dumps({"checked": now, "files": files}, indent=1, ensure_ascii=False) + "\n")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main("--restore" in sys.argv))
