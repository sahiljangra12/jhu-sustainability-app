# Test and regression report

## Update: 2.1.0, new look (December 26, 2026)

Run: https://github.com/sahiljangra12/jhu-sustainability-app/actions/runs/51936209080

| Check | Chromium | Firefox | WebKit |
|---|---|---|---|
| Existing features | 464 of 464 | 464 of 464 | 464 of 464 |
| New features and failures | 237 of 237 | 195 of 195 | 237 of 237 |
| Offline and updates | 21 of 21 | 21 of 21 | 21 of 21 |
| Every page, 12 sizes, two themes | 921 of 921 | 769 of 769 | 769 of 769 |

Firefox ran fewer checks because the test machine gave it no 3D graphics, so it showed the written message instead. **3D in Firefox: NOT TESTED.**

The report below is for 2.0.0.

Release candidate 2.0.0, December 26, 2026. App code at commit `1dcfdab`. Later commits change documents only.

Every number below comes from a run, not an estimate. GitHub run: https://github.com/sahiljangra12/jhu-sustainability-app/actions/runs/51916070752

## Results

| Check | Chromium | Firefox | WebKit |
|---|---|---|---|
| Features from before 2.0, four sizes | PASS, 464 of 464 | PASS, 464 of 464 | PASS, 464 of 464 |
| New features and failure cases | PASS, 189 of 189 | PASS, 189 of 189 | PASS, 189 of 189 |
| Offline, update from 47 to 48, and back | PASS, 21 of 21 | PASS, 21 of 21 | PASS, 21 of 21 |
| Every page at 12 sizes, two themes | PASS, 921 of 921 with accessibility | PASS, 769 of 769 | PASS, 769 of 769 |

| Check without a browser | Result |
|---|---|
| Calculations and statistics against SciPy and statsmodels | PASS, 388 of 388 |
| Database rules on a temporary PostgreSQL | PASS, 126 of 126 |
| Data validation | PASS, 14 of 14 |
| Generated Python notebook runs from top to bottom | PASS |
| ESLint, HTML validation | PASS, no errors |
| Lighthouse budgets | PASS, 13 of 13 |
| Outside links, live | 91 open, 59 refuse robots, 2 to look at |

The two links: `myhealth.wellbeing.jhu.edu` answered 400 and `linktr.ee/jhualtprotein` answered 406. Both may be refusing robots. Open them by hand. The 59 refusals are mostly `jhu.edu` pages that block robots, and they need the same.

## Sizes

320×568, 375×812, 390×844, 393×852, 430×932, 768×1024, 820×1180, 1024×768, 1280×800, 1440×900, 1920×1080, and 844×390 for a phone on its side. 1280 px at 400% zoom gives the same layout as 320 px.

## What was real and what was not

- **Stand-ins (mocked):** weather, air quality, shuttles, map tiles, events, reminders, database replies.
- **Live:** outside links only.
- **NOT TESTED:** a real phone or tablet, a live Supabase project, real push delivery to a phone, a screen reader used by a person, live shuttle data after this change.

No real student record was used.

## Failure cases covered

First visit, returning student, student with version 1 data, empty and damaged files, wrong file types, impossible numbers, double taps, full storage, blocked storage, damaged storage, two tabs, every outside service down, slow network, refused location, midnight, both clock changes, new year, reduced motion, keyboard only.

## Defects found by these tests and fixed

| Defect | Found by |
|---|---|
| Updating data from another tab could crash the tracker | Two tabs |
| "Projects" and "goals" in the plural were not understood by Ask | Ask questions |
| Undo in the message could be covered by a card | Phone |
| An interrupted page animation raised an error | WebKit |
| Light theme: small text and figures too pale, map stayed dark | axe, screenshots |
| Tabs and long names cut at 320 px, figures cut at 1920 px | Size sweep |
| Two elements shared one internal name, so a study name could not be read | Research Lab |
| Automatic entries were not marked as unconfirmed for habits | Tracker |

## Run it yourself

`python3 tests/verify.py`. See [setup](SETUP.md).
