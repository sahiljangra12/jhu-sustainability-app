# %% [markdown]
# # Green Jays waste pilot: repeat the analysis
# Reads the files next to this script and repeats every number in results.json.
# Needs Python 3.9+, numpy and pandas. Run: python analysis.py
# %%
import itertools, json, math, pathlib, sys
import numpy as np, pandas as pd
HERE = pathlib.Path(globals().get("__file__", ".")).resolve(); HERE = HERE.parent if HERE.is_file() else HERE
a = pd.read_csv(HERE / "audits.csv", dtype={"station": str, "hall": str}); s = pd.read_csv(HERE / "stations.csv", dtype=str); plan = json.loads((HERE / "protocol.json").read_text(encoding="utf-8"))["plan"]
# %% [markdown]
# ## Which audits count
# Main audits only, approved by a second person, at approved stations, with a sample above zero. Repeat audits only check quality.
# %%
ok_status = {"Simulated"} if (s["status"] == "Simulated").all() else {"Verified", "Active"}
use = a[(a["kind"] == "main") & (a["status"] == "approved") & a["missing_reason"].isna() & (a["net_kg"] > 0) & a["station"].isin(s.loc[s["status"].isin(ok_status), "id"])].copy()
use["y"] = (100 * use["wrong_kg"] / use["net_kg"]).clip(upper=100)
b, i, f = plan["base"], plan["interv"], plan["follow"]
use["phase"] = np.where(use["week"] <= b, "base", np.where(use["week"] <= b + i, "interv", "follow")); use = use[use["week"] <= b + i + f]
# one row per station: station averages, never single audits, are the units
m = use.pivot_table(index="station", columns="phase", values="y", aggfunc="mean")
d = s[["id", "building", "message_group"]].copy(); d["z"] = d["message_group"].astype(int)
for c in ("base", "interv", "follow"): d[c] = d["id"].map(m[c]) if c in m else np.nan
d["change"], d["persist"] = d["interv"] - d["base"], d["follow"] - d["base"]
# %% [markdown]
# ## Estimate and reshuffling test
# The estimate is the average over halls of (message stations minus comparison stations).
# The test reshuffles message stations only inside each hall, the way they were drawn. For 4 halls with 2 of 4 stations that is 6 x 6 x 6 x 6 = 1,296 ways.
# The interval holds every constant effect that the test does not reject at 5%.
# %%
def infer(t, col, alpha=.05):
    t = t.reset_index(drop=True); v = t[col].to_numpy(float); z0 = t["z"].to_numpy(); have = ~np.isnan(v); per_hall = []
    for _, g in t.groupby("building"):
        idx = g.index.to_numpy(); opts = []
        for pick in itertools.combinations(idx, int(z0[idx].sum())):
            T = [j for j in pick if have[j]]; C = [j for j in idx if j not in pick and have[j]]
            opts.append((v[T].mean() - v[C].mean(), z0[T].mean() - z0[C].mean(), 1) if T and C else (0.0, 0.0, 0))
        per_hall.append(opts)
    actual = [next(o for o, p in zip(L, itertools.combinations(g.index, int(g["z"].sum()))) if all(z0[j] for j in p)) for L, (_, g) in zip(per_hall, t.groupby("building"))]
    n = sum(o[2] for o in actual)
    if not n: return None
    est = sum(o[0] for o in actual) / n; D, E = [], []
    for combo in itertools.product(*per_hall):
        k = sum(o[2] for o in combo)
        if k: D.append(sum(o[0] for o in combo) / k); E.append(sum(o[1] for o in combo) / k)
    D, E = np.array(D), np.array(E); tol = 1e-9 * max(1, abs(est)); p = float(np.mean(np.abs(D) >= abs(est) - tol)); g = D - est * E; sg = np.where(np.abs(g) <= tol, 0, np.sign(g))
    def reach(side):
        den = 1 + side * sg * E; r = np.where(den < 1e-12, np.inf, np.abs(g) / np.where(den < 1e-12, 1, den)); return np.where(sg == 0, np.where(np.abs(E) > 1 - 1e-12, np.inf, 0.0), r)
    k = int(math.floor(alpha * len(D) + 1e-9)); hi, lo = np.sort(reach(1))[::-1][k], np.sort(reach(-1))[::-1][k]
    return dict(est=float(est), p=p, lo=None if np.isinf(lo) else float(est - lo), hi=None if np.isinf(hi) else float(est + hi), draws=len(D))
out = {"main": infer(d, "change"), "persist": infer(d, "persist")}
# %% [markdown]
# ## Other weightings and checks
# %%
u = d.dropna(subset=["change"]); w = use[use["phase"] != "follow"].groupby("station")["net_kg"].sum(); W = u["id"].map(w)
avg = lambda q: float(np.average(u.loc[q, "change"], weights=W[q])); out["mass"] = avg(u["z"] == 1) - avg(u["z"] == 0)
r = use[use["station"].isin(u["id"])].assign(z=lambda x: x["station"].map(d.set_index("id")["z"])).groupby(["z", "phase"])[["wrong_kg", "net_kg"]].sum(); q = 100 * r["wrong_kg"] / r["net_kg"]
out["ratio"] = float((q[1, "interv"] - q[1, "base"]) - (q[0, "interv"] - q[0, "base"])); weekly = []
for k in range(b + 1, b + i + f + 1):
    x = use[use["week"] == k].set_index("station")["y"]; t = d.copy(); t["w"] = t["id"].map(x) - t["base"]; z = infer(t, "w"); weekly.append(None if z is None else z["est"])
out["weekly"] = weekly; out["leave_one_hall_out"] = {h: infer(d[d["building"] != h], "change")["est"] for h in sorted(d["building"].unique())} if d["building"].nunique() > 2 else {}
X = np.column_stack([np.ones(len(u)), u["z"]] + [(u["building"] == h).astype(float) for h in sorted(u["building"].unique())[1:]]); beta, *_ = np.linalg.lstsq(X, u["change"], rcond=None); out["hall_adjusted"] = float(beta[1])
print(json.dumps(out, indent=1))
# %% [markdown]
# ## Compare with the app
# %%
want = json.loads((HERE / "results.json").read_text(encoding="utf-8")); bad = []
def same(name, x, y):
    if (x is None) != (y is None) or (x is not None and abs(x - y) > 1e-6 * max(1, abs(y))): bad.append(f"{name}: here {x}, app {y}")
for g in ("main", "persist"):
    if out[g] and want.get(g):
        for k in ("est", "p", "lo", "hi"): same(g + " " + k, out[g][k], want[g][k])
for g in ("mass", "ratio", "hall_adjusted"): same(g, out[g], want[g])
for k, (x, y) in enumerate(zip(out["weekly"], want["weekly"])): same(f"week {b + 1 + k}", x, y)
for h in out["leave_one_hall_out"]: same("without " + h, out["leave_one_hall_out"][h], want["leave_one_hall_out"][h])
print("Every number matches the app." if not bad else "DIFFERENCES:\n" + "\n".join(bad))
if bad and "ipykernel" not in sys.modules: sys.exit(1)
