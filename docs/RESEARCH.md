# Research methods in the Lab

Code: `lab/stats.js`. Every method is compared with SciPy or statsmodels (`tests/make_reference.py` writes the reference values).

| Question | Method | Refuses when |
|---|---|---|
| Describe one measure | Mean, median, spread, t interval | Fewer than 2 values |
| Compare two groups | Welch t test, Hedges g | Not exactly two groups |
| Before and after | Paired t test | Too few pairs |
| Compare shares | Newcombe interval, two-proportion test | Not a yes/no measure |
| Two measures together | Pearson, Spearman | No variation |
| Several causes | Least squares, cluster-robust errors | Same column twice, too few rows |
| Yes/no outcome | Logistic regression | One variable splits the data perfectly |
| Change against a comparison group | Difference-in-differences on site averages, exact reshuffling test | Sites missing a period |
| How many do I need? | Noncentral t power with clustering | Impossible inputs |

**Rules the Lab follows.** Show how many rows were used and dropped. Show the interval before the p-value. State limits next to the result. Warn when there are few clusters. Never fill in missing values without saying so.

**Reproducing a result.** Each dataset version has a SHA-256 fingerprint. The notebook contains the data and Python code for the same analysis. `tests/notebook.py` runs one from top to bottom.

**Not included.** Survey weights, mixed models, corrections for many tests. Use R or Python for those.
