"""Everything, one command:  python3 tests/verify.py [quick]
Writes tests/out/summary.json. A check that cannot run here is reported as NOT TESTED, never as passed."""
import json, os, re, shutil, subprocess, sys, time
from pathlib import Path
R = Path(__file__).resolve().parent.parent; O = R / "tests" / "out"; O.mkdir(exist_ok=True); quick = "quick" in sys.argv; eng = os.environ.get("BROWSERS", "chromium").split(","); py = sys.executable
jobs = [("Calculations and statistics", ["node", "tests/unit.mjs"]), ("Pilot engine against Python", ["node", "tests/unit-pilot.mjs"]), ("Database rules", ["node", "tests/db.mjs"]), ("Data validation", [py, "tests/test_validate.py"]), ("Data files", [py, "scripts/validate_data.py""]), ("Code style", ["npx", "eslint", ".", "--quiet"]), ("HTML", ["npx", "html-validate", "index.html", "privacy.html", "widget.html", "display.html"])]  + ([("Grant budget arithmetic", [py, "grant/build.py", "--check"])] if (R / "grant").exists() else [])
for e in eng: jobs += [(f"Existing features, {e}", [py, "tests/regression.py", e, "ph,dk" if quick else "ph,sm,pad,dk"]), (f"New features, {e}", [py, "tests/features.py", e]), (f"Pilot, {e}", [py, "tests/pilot.py", e]), (f"Offline and updates, {e}", [py, "tests/offline.py", e]), (f"Layout, {e}", [py, "tests/layout.py", e] + (["quick"] if quick or e != "chromium" else []))]
jobs += [("Generated notebook", [py, "tests/notebook.py"])] + ([] if quick else [("Speed", [py, "tests/perf.py"])]); res = []
for n, c in jobs:
    t = time.time(); r = subprocess.run(c, cwd=R, capture_output=True, text=True); out = r.stdout + r.stderr; st = "NOT TESTED" if "NOT TESTED" in out and "FAIL " not in out and not re.search(r"\d+ passed", out) else "PASS" if r.returncode == 0 else "FAIL"; m = re.findall(r"(\d+) passed, (\d+) failed", out); tail = m[-1] if m else None
    res.append({"check": n, "status": st, "passed": tail and int(tail[0]), "failed": tail and int(tail[1]), "seconds": round(time.time() - t)}); print(f"{st:10} {n:42} {(tail[0] + ' passed, ' + tail[1] + ' failed') if tail else ''}", flush=True)
    if st == "FAIL": print("\n".join(x for x in out.splitlines() if "FAIL" in x or "rror" in x)[:3000], flush=True)
(O / "summary.json").write_text(json.dumps({"when": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "browsers": eng, "results": res}, indent=1)); sys.exit(any(r["status"] == "FAIL" for r in res))
