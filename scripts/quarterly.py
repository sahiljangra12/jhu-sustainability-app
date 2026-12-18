"""Builds the Green Jay quarterly report from the public aggregate views in Supabase.

Outputs, in reports/<YYYY-Qn>/:
  greenjay-<Q>-buildings.csv   building totals (small groups merged for privacy)
  greenjay-<Q>-actions.csv     actions by type and detail, campus-wide
  summary.json                 numbers the website's Reports page reads
  report.tex                   LaTeX source; the workflow compiles it to report.pdf

Runs daily: it publishes the previous quarter once that quarter has ended, and skips if
that report already exists or the database is not connected. Set QUARTER=2026-Q4 to force one.
"""
import csv, json, os, re, sys, datetime as dt, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPORTS = ROOT / "reports"
cfg = (ROOT / "js" / "config.js").read_text()
URL = (re.search(r'SUPABASE_URL:\s*"([^"]*)"', cfg) or [None, ""])[1].rstrip("/")
KEY = (re.search(r'SUPABASE_ANON_KEY:\s*"([^"]*)"', cfg) or [None, ""])[1]
MIN = int((re.search(r"MIN_PARTICIPANTS:\s*(\d+)", cfg) or [None, "3"])[1])


def out(key, val):
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as f:
            f.write(f"{key}={val}\n")


def prev_quarter(today):
    q = (today.month - 1) // 3 + 1
    y, q = (today.year, q - 1) if q > 1 else (today.year - 1, 4)
    return f"{y}-Q{q}"


def get(path):
    req = urllib.request.Request(f"{URL}/rest/v1/{path}", headers={"apikey": KEY, "Authorization": f"Bearer {KEY}"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())


def tex(s):
    return re.sub(r"([&%$#_{}])", r"\\\1", str(s)).replace("~", r"\textasciitilde{}").replace("^", r"\^{}")


LABELS = {"walk": "Walked", "bike": "Biked", "shuttle": "JHU shuttle", "transit": "MTA transit", "circ": "Circulator / Collegetown",
          "carpool": "Carpool", "car": "Drove alone", "beef": "Beef", "lamb": "Lamb", "cheese": "Cheese", "pork": "Pork",
          "chicken": "Chicken", "eggs": "Eggs", "fish": "Farmed fish", "tofu": "Tofu", "nuts": "Nuts", "beans": "Beans",
          "peas": "Peas or lentils", "cup": "Reusable cup or bottle", "compost": "Composted scraps", "sort": "Sorted waste right",
          "ffa": "Free Food Alert pickup", "lights": "Lights and chargers off", "used": "Bought secondhand", "bag": "Own bag",
          "event": "Green event"}


def main():
    quarter = os.environ.get("QUARTER") or prev_quarter(dt.date.today())
    if not re.fullmatch(r"\d{4}-Q[1-4]", quarter):
        sys.exit(f"bad quarter {quarter}")
    folder = REPORTS / quarter
    if not URL or not KEY:
        print("Database not connected yet (js/config.js); skipping report.")
        return
    if (folder / "summary.json").exists() and not os.environ.get("QUARTER"):
        print(quarter, "already published")
        return

    campus = get(f"quarterly_campus?select=*&quarter=eq.{quarter}")
    if not campus or not campus[0]["actions"]:
        print("No entries for", quarter)
        return
    c = campus[0]
    bl = get(f"quarterly_buildings?select=*&quarter=eq.{quarter}")
    bd = get(f"quarterly_breakdown?select=*&quarter=eq.{quarter}")
    prev_q = prev_quarter(dt.date(int(quarter[:4]), (int(quarter[-1]) - 1) * 3 + 1, 15))
    pc = get(f"quarterly_campus?select=*&quarter=eq.{prev_q}")
    pc = pc[0] if pc else None

    # privacy: merge buildings with fewer than MIN participants
    shown, other = [], {"actions": 0, "kg_avoided": 0.0, "miles": 0.0, "participants": 0, "count": 0}
    for b in bl:
        if b["participants"] >= MIN:
            shown.append(b)
        else:
            other["actions"] += b["actions"]; other["kg_avoided"] += float(b["kg_avoided"]); other["miles"] += float(b["miles"])
            other["participants"] += b["participants"]; other["count"] += 1
    shown.sort(key=lambda b: float(b["kg_avoided"]), reverse=True)

    # campus-wide action breakdown (no building split, so no small cells)
    acts = {}
    for r in bd:
        k = (r["kind"], r["detail"])
        a = acts.setdefault(k, {"kind": r["kind"], "detail": r["detail"], "actions": 0, "miles": 0.0, "kg_avoided": 0.0})
        a["actions"] += r["actions"]; a["miles"] += float(r["miles"]); a["kg_avoided"] += float(r["kg_avoided"])
    acts = sorted(acts.values(), key=lambda a: (-a["actions"]))

    folder.mkdir(parents=True, exist_ok=True)
    with open(folder / f"greenjay-{quarter}-buildings.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["quarter", "building", "actions", "kg_co2e_avoided", "miles_logged", "participants"])
        for b in shown:
            w.writerow([quarter, b["building"], b["actions"], b["kg_avoided"], b["miles"], b["participants"]])
        if other["count"]:
            w.writerow([quarter, f"Other buildings ({other['count']}, fewer than {MIN} participants each)", other["actions"],
                        round(other["kg_avoided"], 2), round(other["miles"], 2), "suppressed"])
    with open(folder / f"greenjay-{quarter}-actions.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["quarter", "kind", "detail", "label", "actions", "miles_logged", "kg_co2e_avoided"])
        for a in acts:
            w.writerow([quarter, a["kind"], a["detail"], LABELS.get(a["detail"], a["detail"]), a["actions"], round(a["miles"], 2), round(a["kg_avoided"], 2)])

    summary = {
        "quarter": quarter, "published": dt.date.today().isoformat(),
        "campus": {k: (float(v) if isinstance(v, str) else v) for k, v in c.items() if k != "quarter"},
        "previous": ({k: (float(v) if isinstance(v, str) else v) for k, v in pc.items() if k != "quarter"} if pc else None),
        "buildings": [{"building": b["building"], "actions": b["actions"], "kg_avoided": float(b["kg_avoided"]),
                       "miles": float(b["miles"]), "participants": b["participants"]} for b in shown],
        "other": other if other["count"] else None,
        "actions": [{**a, "label": LABELS.get(a["detail"], a["detail"])} for a in acts],
        "files": {"buildings_csv": f"greenjay-{quarter}-buildings.csv", "actions_csv": f"greenjay-{quarter}-actions.csv", "pdf": "report.pdf"},
        "min_participants": MIN,
    }
    (folder / "summary.json").write_text(json.dumps(summary, indent=1))

    # LaTeX report
    kg = float(c["kg_avoided"])
    top = shown[:12]
    mx = max([float(b["kg_avoided"]) for b in top] + [1])
    rows = "\n".join(
        f"{i+1} & {tex(b['building'])} & {b['participants']} & {b['actions']} & {float(b['kg_avoided']):,.1f} & \\gjbar{{{float(b['kg_avoided'])/mx:.3f}}} \\\\"
        for i, b in enumerate(top)) or r"\multicolumn{6}{l}{No building reached the privacy threshold this quarter.} \\"
    arows = "\n".join(f"{tex(a['kind'].title())} & {tex(LABELS.get(a['detail'], a['detail']))} & {a['actions']} & {a['miles']:,.1f} & {a['kg_avoided']:,.1f} \\\\" for a in acts[:18])
    delta = ""
    if pc and float(pc["kg_avoided"]) > 0:
        ch = (kg - float(pc["kg_avoided"])) / float(pc["kg_avoided"]) * 100
        delta = f"{ch:+.0f}\\% vs {tex(prev_q)}"
    tpl = (ROOT / "scripts" / "report_template.tex").read_text()
    for k, v in {
        "QUARTER": tex(quarter), "PUBLISHED": dt.date.today().strftime("%B %-d, %Y"),
        "KG": f"{kg:,.0f}", "MILES": f"{float(c['miles']):,.0f}", "CARMI": f"{kg/0.4:,.0f}",
        "ACTIONS": f"{c['actions']:,}", "PEOPLE": f"{c['participants']:,}", "BUILDINGS": f"{c['buildings']:,}",
        "TRIPS": f"{c['trips']:,}", "MEALS": f"{c['meals']:,}", "HABITS": f"{c['habits']:,}", "DELTA": delta or "first quarter on record",
        "BROWS": rows, "AROWS": arows, "MIN": str(MIN),
        "OTHER": ((f"{other['count']} more buildings each had" if other["count"] > 1 else "1 more building had") + f" fewer than {MIN} participants; together they logged {other['actions']} actions and {other['kg_avoided']:,.1f} kg avoided." if other["count"] else ""),
    }.items():
        tpl = tpl.replace("<<" + k + ">>", v)
    (folder / "report.tex").write_text(tpl)

    idx_path = REPORTS / "index.json"
    idx = json.loads(idx_path.read_text()) if idx_path.exists() else {"quarters": []}
    idx["quarters"] = [q for q in idx["quarters"] if q["quarter"] != quarter] + [
        {"quarter": quarter, "published": summary["published"], "kg_avoided": kg, "actions": c["actions"], "participants": c["participants"]}]
    idx["quarters"].sort(key=lambda q: q["quarter"], reverse=True)
    idx_path.write_text(json.dumps(idx, indent=1))
    out("tex_dir", f"reports/{quarter}")
    print("built", quarter)


if __name__ == "__main__":
    main()
