"""Independent Python version of the pilot analysis, written from the protocol and not from the JavaScript.
Writes tests/reference_pilot.json. Run again only when the method changes: python3 tests/make_reference_pilot.py"""
import itertools, json, math, pathlib
import numpy as np, pandas as pd, statsmodels.formula.api as smf
OUT = pathlib.Path(__file__).with_name("reference_pilot.json")
PLAN = dict(base=4, interv=6, follow=2); ph = lambda w: "base" if w <= 4 else "interv" if w <= 10 else "follow"
def make(name, eff, seed, halls=4, per=4, treated=2, noise=2.5, spread=4, drop=None, const=False, weeks=range(1, 13), mass=None, noeffectvar=False):
    r = np.random.default_rng(seed); st, rows = [], []
    for h in range(halls):
        n = per[h] if isinstance(per, list) else per; k = treated[h] if isinstance(treated, list) else treated; z = np.zeros(n, int); z[r.choice(n, k, replace=False)] = 1
        for s in range(n):
            i = f"H{h+1}-S{s+1}"; st.append(dict(id=i, building=f"H{h+1}", floor=str(s // 2 + 1), z=int(z[s]))); b = 25 + r.normal() * spread
            for w in weeks:
                y = 20.0 if const else float(np.clip(b + (eff if z[s] and w > 4 else 0) + r.normal() * noise, 0, 100)); m = float(round(r.uniform(6, 16) if mass is None else mass * (1 + 9 * (s == 0)), 3))
                if drop and drop(h, s, w, r): continue
                rows.append(dict(station=i, week=int(w), y=round(y, 6), m=m, k=round(m * round(y, 6) / 100, 12)))
    return name, st, rows
def stat(df, val, z):  # equal weight per hall; halls missing a group drop out
    d = []
    for _, g in df.groupby("building"):
        t = g.loc[z[g.index] == 1, val].dropna(); c = g.loc[z[g.index] == 0, val].dropna()
        if len(t) and len(c): d.append(t.mean() - c.mean())
    return np.mean(d) if d else np.nan
def draws(df):
    blocks = [list(g.index) for _, g in df.groupby("building")]; ks = [int(df.loc[b, "z"].sum()) for b in blocks]
    for pick in itertools.product(*[itertools.combinations(b, k) for b, k in zip(blocks, ks)]):
        z = np.zeros(len(df), int); z[[i for p in pick for i in p]] = 1; yield z
def fast(df, val):
    """matrix of draws as linear weights so p(effect) can be recomputed for shifted outcomes"""
    v = df[val].to_numpy(float); ok = ~np.isnan(v); W = []
    for z in draws(df):
        w = np.zeros(len(df)); n = 0
        for _, g in df.groupby("building"):
            i = g.index.to_numpy(); t = i[(z[i] == 1) & ok[i]]; c = i[(z[i] == 0) & ok[i]]
            if len(t) and len(c): w[t] += 1 / len(t); w[c] -= 1 / len(c); n += 1
        if n: W.append(w / n)
    return np.array(W), np.where(ok, v, 0.0)
def infer(df, val):
    est = stat(df, val, df["z"].to_numpy()); W, v = fast(df, val); z = np.where(df[val].isna(), 0, df["z"]).astype(float)
    def p(tau): return float(np.mean(np.abs(W @ (v - tau * z)) >= abs(est - tau) - 1e-9 * max(1, abs(est))))
    out = dict(est=float(est), p=p(0.0), n=len(W))
    if 2 / len(W) > .05 or p(est + 1e7) > .05: return {**out, "lo": None, "hi": None}
    def edge(s):
        a, b = 0.0, 1.0
        while p(est + s * b) > .05: b *= 2
        for _ in range(80):
            m = (a + b) / 2
            if p(est + s * m) > .05: a = m
            else: b = m
        return float(est + s * (a + b) / 2)
    return {**out, "lo": edge(-1), "hi": edge(1)}
def answer(st, rows):
    S = pd.DataFrame(st); R = pd.DataFrame(rows); R["ph"] = R.week.map(ph); m = R.pivot_table(index="station", columns="ph", values="y", aggfunc="mean").reindex(S.id)
    for c in ("base", "interv", "follow"): S[c] = m[c].to_numpy() if c in m else np.nan
    S["d"] = S.interv - S.base; S["pd"] = S.follow - S.base; o = dict(main=infer(S, "d")); o["persist"] = infer(S, "pd") if S.pd.notna().any() else None
    U = S.dropna(subset=["d"]).copy()
    if U.d.std() > 0 and len(U) > U.building.nunique() + 2:
        a = smf.ols("d ~ z + C(building)", U).fit(); b = smf.ols("interv ~ z + base + C(building)", U).fit(); c = a.conf_int().loc["z"]; e = b.conf_int().loc["z"]; o["hall"] = [a.params["z"], a.bse["z"], a.pvalues["z"], *c]; o["ancova"] = [b.params["z"], b.bse["z"], b.pvalues["z"], *e]
    w = R[R.ph != "follow"].groupby("station").m.sum(); U["w"] = U.id.map(w); wm = lambda q: np.average(q.d, weights=q.w); o["mass"] = float(wm(U[U.z == 1]) - wm(U[U.z == 0]))
    q = R[R.station.isin(U.id)].merge(S[["id", "z"]], left_on="station", right_on="id"); t = q.groupby(["z", "ph"])[["k", "m"]].sum(); rt = 100 * t.k / t.m; o["ratio"] = float((rt[1, "interv"] - rt[1, "base"]) - (rt[0, "interv"] - rt[0, "base"]))
    o["week7"] = None; wk = R[R.week == 7].set_index("station").y; S["w7"] = S.id.map(wk) - S.base
    if S.w7.notna().any(): x = infer(S, "w7"); o["week7"] = x
    o["leave"] = {}
    for h in sorted(S.building.unique()):
        L = S[S.building != h].reset_index(drop=True)
        if S.building.nunique() > 2: x = infer(L, "d"); o["leave"][h] = [x["est"], x["p"]]
    return o
CASES = [make("improvement", -6, 11), make("no effect", 0, 12), make("worsening", 6, 13), make("zero variance", 0, 14, const=True), make("missing periods", -4, 15, drop=lambda h, s, w, r: r.random() < .15),
     make("incomplete hall", -5, 16, drop=lambda h, s, w, r: h == 2 and w > 4), make("one station without a baseline", -5, 17, drop=lambda h, s, w, r: h == 1 and s == 0 and w < 5), make("unequal halls", -5, 18, per=[4, 3, 5, 4], treated=[2, 1, 2, 2]),
     make("very small sample", -5, 19, halls=1), make("two halls", -8, 20, halls=2, noise=1), make("unequal weights", -5, 21, mass=2.0), make("five halls", -3, 22, halls=5)]
J = []
for n, st, rows in CASES: a = answer(st, rows); J.append(dict(name=n, stations=[{k: s[k] for k in ("id", "building", "floor")} for s in st], groups={s["id"]: s["z"] for s in st}, rows=rows, want=a)); print(n, {k: a["main"][k] for k in ("est", "p", "lo", "hi", "n")})
OUT.write_text(json.dumps(J, separators=(",", ":"), default=float).replace("NaN", "null"))
