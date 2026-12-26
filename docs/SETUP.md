# Setup

You need Python 3.10 or newer. For the tests you also need Node 22.

## Run the app

```
git clone https://github.com/sahiljangra12/jhu-sustainability-app
cd jhu-sustainability-app
git checkout green-jays-2.0
python3 -m http.server 8101
```

Open http://localhost:8101. For the demonstration open http://localhost:8101/?demo=1.

## Run every check

```
npm ci
pip install playwright scipy statsmodels pandas matplotlib
playwright install
python3 tests/verify.py
```

`python3 tests/verify.py quick` takes a few minutes. `BROWSERS=chromium,firefox,webkit python3 tests/verify.py` runs all three browsers. The database test needs PostgreSQL. Without it, that test reports NOT TESTED.
