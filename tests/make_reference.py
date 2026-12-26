"""Independent answers from SciPy and statsmodels. Run: python tests/make_reference.py  (writes tests/reference.json)
The JavaScript engine is then compared with these numbers in tests/unit.mjs."""
import json, itertools, warnings, pathlib
import numpy as np, scipy.stats as st, statsmodels.api as sm
from statsmodels.stats.power import TTestIndPower
from statsmodels.stats.proportion import proportion_confint, proportions_ztest, confint_proportions_2indep
rng = np.random.default_rng(20270129); R = {}
R["dist"] = dict(t=[[t, v, float(st.t.cdf(t, v))] for t in (-3.2, -0.4, 0, 1.1, 2.5, 9) for v in (1, 2.7, 5, 30, 400)],
  tinv=[[p, v, float(st.t.ppf(p, v))] for p in (.6, .9, .975, .995) for v in (1, 2, 3.3, 10, 200)],
  norm=[[z, float(st.norm.cdf(z))] for z in (-6, -1.96, -.1, 0, .7, 2.33, 5)], norminv=[[p, float(st.norm.ppf(p))] for p in (.001, .025, .5, .8, .975, .9999)],
  f=[[f, a, b, float(st.f.sf(f, a, b))] for f in (.3, 1, 4.2, 20) for a in (1, 3) for b in (4, 50)], chi2=[[x, k, float(st.chi2.sf(x, k))] for x in (.2, 3.84, 15) for k in (1, 2, 7)])
x = np.round(rng.normal(20, 6, 37), 3); y = np.round(rng.normal(16, 9, 29), 3)
ci = st.t.interval(.95, len(x) - 1, x.mean(), st.sem(x))
R["describe"] = dict(x=x.tolist(), mean=x.mean(), sd=x.std(ddof=1), median=float(np.median(x)), q1=float(np.quantile(x, .25)), q3=float(np.quantile(x, .75)), lo=ci[0], hi=ci[1])
w = st.ttest_ind(x, y, equal_var=False); wc = w.confidence_interval(.95); sp = np.sqrt(((len(x)-1)*x.var(ddof=1)+(len(y)-1)*y.var(ddof=1))/(len(x)+len(y)-2))
R["welch"] = dict(x=x.tolist(), y=y.tolist(), t=w.statistic, p=w.pvalue, df=w.df, lo=wc.low, hi=wc.high, d=(x.mean()-y.mean())/sp)
b = np.round(rng.normal(18, 4, 22), 2); a = np.round(b - rng.normal(1.5, 2, 22), 2); r = st.ttest_rel(a, b); rc = r.confidence_interval(.95)
R["paired"] = dict(before=b.tolist(), after=a.tolist(), t=r.statistic, p=r.pvalue, lo=rc.low, hi=rc.high)
R["prop"] = [[k, n, *map(float, proportion_confint(k, n, method="wilson"))] for k, n in ((0, 10), (3, 17), (50, 50), (412, 1000))]
z, p = proportions_ztest([48, 71], [160, 170]); lo, hi = confint_proportions_2indep(48, 160, 71, 170, method="newcomb", compare="diff")
R["twoprop"] = dict(a=[48, 160, 71, 170], z=float(z), p=float(p), lo=float(lo), hi=float(hi))
u = np.round(rng.normal(0, 1, 40), 3); v = np.round(.5 * u + rng.normal(0, 1, 40), 1); pr = st.pearsonr(u, v); pc = pr.confidence_interval(.95); s = st.spearmanr(u, v)
R["corr"] = dict(x=u.tolist(), y=v.tolist(), r=pr.statistic, p=pr.pvalue, lo=pc.low, hi=pc.high, rho=s.statistic, rhop=s.pvalue)
n = 60; X = np.c_[np.round(rng.normal(50, 10, n), 2), np.round(rng.uniform(0, 1, n), 3)]; g = np.repeat(np.arange(10), 6); Y = np.round(3 + .2 * X[:, 0] - 4 * X[:, 1] + rng.normal(0, 1, 10)[g] + rng.normal(0, 2, n), 3)
def pack(m, k="tvalues"): c = m.conf_int(); return dict(est=m.params.tolist(), se=m.bse.tolist(), stat=getattr(m, k).tolist(), p=m.pvalues.tolist(), lo=c[:, 0].tolist(), hi=c[:, 1].tolist())
o = sm.OLS(Y, sm.add_constant(X)).fit(); oc = sm.OLS(Y, sm.add_constant(X)).fit(cov_type="cluster", cov_kwds={"groups": g}, use_t=True)
R["ols"] = dict(X=X.tolist(), y=Y.tolist(), g=g.tolist(), **pack(o), r2=o.rsquared, adj=o.rsquared_adj, F=o.fvalue, Fp=o.f_pvalue, cl=pack(oc))
n = 160; X = np.c_[np.round(rng.normal(12, 5, n), 2), rng.integers(0, 2, n)]; q = 1 / (1 + np.exp(-(-2 + .12 * X[:, 0] + .8 * X[:, 1]))); Y = (rng.uniform(size=n) < q).astype(int)
l = sm.Logit(Y, sm.add_constant(X)).fit(disp=0, tol=1e-14, maxiter=100); R["logit"] = dict(X=X.tolist(), y=Y.tolist(), **pack(l), ll=l.llf, r2=l.prsquared, lrp=l.llr_pvalue)
rows = []; 
for i in range(8):
    base = rng.normal(24, 4)
    for t in range(12): rows.append(dict(site=f"S{i}", treated=int(i < 4), post=int(t >= 5), y=round(float(base - (3 if i < 4 and t >= 5 else 0) + rng.normal(0, 2)), 3)))
ch = {}; 
for r_ in rows: ch.setdefault((r_["site"], r_["treated"]), {0: [], 1: []})[r_["post"]].append(r_["y"])
d = [(k[1], np.mean(v[1]) - np.mean(v[0])) for k, v in ch.items()]; T = [c for t, c in d if t]; C = [c for t, c in d if not t]; tt = st.ttest_ind(T, C); tc = tt.confidence_interval(.95)
allc = [c for _, c in d]; est = np.mean(T) - np.mean(C); perms = [np.mean([allc[i] for i in c]) - np.mean([allc[i] for i in range(8) if i not in c]) for c in itertools.combinations(range(8), 4)]
R["did"] = dict(rows=rows, est=est, p=tt.pvalue, lo=tc.low, hi=tc.high, perm=float(np.mean(np.abs(perms) >= abs(est) - 1e-12)))
P = TTestIndPower(); R["power"] = [[d_, n_, m_, float(P.power(d_, n_, .05, m_ / n_))] for d_, n_, m_ in ((.5, 64, 64), (.2, 100, 80), (1.2, 8, 8), (2, 3, 3), (.05, 5000, 5000), (.8, 2, 2))]
R["size"] = [[d_, pw, int(np.ceil(P.solve_power(d_, power=pw, alpha=.05)))] for d_, pw in ((.5, .8), (.3, .9), (.8, .8))]
def cp(d, icc, m, k): de = 1 + (m - 1) * icc; v = 2 * (k - 1); nc = d * np.sqrt(k * m / (2 * de)); c = st.t.ppf(.975, v); return float(st.nct.sf(c, v, nc) + st.nct.cdf(-c, v, nc))
R["cluster"] = [[d_, i, m, k, cp(d_, i, m, k)] for d_, i, m, k in ((.5, .05, 75, 2), (.5, .05, 40, 6), (.4, .02, 30, 10), (.8, .1, 12, 2))]
pathlib.Path(__file__).with_name("reference.json").write_text(json.dumps(R)); print("wrote reference.json", {k: len(json.dumps(v)) for k, v in R.items()})
