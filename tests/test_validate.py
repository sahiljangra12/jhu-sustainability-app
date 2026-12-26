"""Checks that broken refreshes are caught. Run: python tests/test_validate.py"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "scripts")); sys.dont_write_bytecode = True
import validate_data as V
D = V.DATA; ok = bad = 0
def T(name, cond):
    global ok, bad
    if cond: ok += 1
    else: bad += 1; print("FAIL", name)
P = json.loads((D / "places.json").read_text()); J = json.dumps
T("current places pass", V.check("places.json", J(P))["ok"])
T("empty list fails", not V.check("places.json", J({**P, "places": []}))["ok"])
T("cut-off file fails", not V.check("places.json", J(P)[:500])["ok"])
T("wrong shape fails", not V.check("places.json", "[]")["ok"]); T("error page fails", not V.check("news.json", "<html>503</html>")["ok"])
T("swapped coordinates fail", not V.check("places.json", J({**P, "places": [{**P["places"][0], "lat": -76.6, "lon": 39.3}] + P["places"][1:]}))["ok"])
T("text coordinates fail", not V.check("places.json", J({**P, "places": [{**P["places"][0], "lat": "39.3"}] + P["places"][1:]}))["ok"])
T("repeated ids fail", not V.check("places.json", J({**P, "places": P["places"] + P["places"][:1]}))["ok"])
E = json.loads((D / "events.json").read_text()); e = E["events"][0]
T("no events is allowed", V.check("events.json", J({**E, "events": []}))["ok"]); T("script link fails", not V.check("events.json", J({"events": [{**e, "url": "javascript:alert(1)"}]}))["ok"]); T("bad date fails", not V.check("events.json", J({"events": [{**e, "start": "soon"}]}))["ok"])
I = json.loads((D / "institutional.json").read_text()); I["metrics"][0]["points"][0][1] = 400; T("a percentage over 100 fails", not V.check("institutional.json", J(I))["ok"])
s = {r[0]: r for r in json.loads((D / "institutional.json").read_text())["tables"][0]["rows"]}; names = list(s)
for i in (1, 2): T(f"Scope 1 adds up ({[0, 2024, 2025][i]})", abs(sum(s[n][i] for n in names[:3]) - s["Scope 1 total"][i]) < 1.5)
print(f"data checks: {ok} passed, {bad} failed"); sys.exit(bad > 0)
