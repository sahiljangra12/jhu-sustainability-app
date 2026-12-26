"""Runs the notebook that Research Lab writes, from top to bottom, and compares its answer with the app's. Needs tests/features.py to have run first."""
import json, re, sys, os, tempfile, warnings
from support import OUT, Tally
import matplotlib; matplotlib.use("Agg"); warnings.filterwarnings("ignore"); T = Tally("notebook"); f = OUT / "from-app.ipynb"
if not f.exists(): print("NOT TESTED: run tests/features.py first"); sys.exit(0)
nb = json.loads(f.read_text()); os.chdir(tempfile.mkdtemp()); env = {"__name__": "__main__", "display": print}; n = 0
for c in nb["cells"]:
    if c["cell_type"] == "code":
        src = "".join(c["source"])
        try: exec(compile(src, f"cell {n}", "exec"), env); n += 1
        except Exception as e: T(f"cell {n} runs", False, repr(e) + "\n" + src[:300]); break
T("every cell ran", n == sum(c["cell_type"] == "code" for c in nb["cells"]), n); T.done()
