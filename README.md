# Green Jays — the Johns Hopkins campus app

One no-login app for campus life and sustainability at Johns Hopkins. Students get their classes, deadlines, shuttles, food, safety and guides; the community and the JHU Office of Climate & Sustainability get campus data, building leaderboards and quarterly reports. Static files on GitHub Pages; installs on phones like an app.

**Live:** https://sustainability.sahillab.com/

Blue Jay Buddy, the earlier student hub, is now part of Green Jays. Classes, deadlines and settings saved there on the same browser carry over by themselves.

## Student life
- **Today** — next class with a leave-by time, what's due, weather advice, the next JHMI shuttle, what's open, key dates, a checklist and a card that follows the time of day
- **Campus** — every section and tool in one place, pinned cards and picks for your program
- **Classes** — week view from an SIS PDF, screenshot or pasted text (read on the device), deadlines from the Canvas calendar file, reminders, calendar export, key dates, GPA, final-grade and focus-timer tools
- **Shuttles** — live arrivals every 30 seconds, a live bus map, the stops nearest to you, night rides and city buses
- **Food, Events & rec, Health, Services, Find a building, Safety, How-to guides** — official links and phone numbers, each with the month it was last checked
- **Search** — one search across student services, guides, buildings, bins and green groups (press `/` on a computer)

## Sustainability
- **Campus data** — goal rings (clean power, waste, emissions), 2025 emissions breakdown with market/location-based toggle, transport, dining, labs
- **Green guide** — campus-aware "which bin?" search, special items, car-free transport, low-waste food and moving tips
- **My impact** — trip, meal and habit tracker. Savings are shown only against your own comparison ([method](docs/METHODOLOGY.md))
- **Research Lab** — projects, dataset checks, tested statistics, reports and Python notebooks
- **Campus performance** — published JHU figures with sources, and gaps marked as gaps
- **Ask Green Jays** — rule-based answers with sources, made on your device
- **Living Lab** — a proposed waste-sorting pilot and a [reviewer demonstration](https://sustainability.sahillab.com/?demo=1). Not funded, approved or started
- **For reviewers and Pilot workspace** — `#review` and `#pilot`: a guided tour, station registry, audit form, messages, blocked statistics and exports. All example data is simulated
- **Get involved** — green student groups filterable by campus, events, internships, grants (including Campus as a Living Lab), Green Labs, newsletter

## Phone app, automation and widgets
- **Install**: open the site on a phone → *Add to Home Screen* (iPhone: Share menu; Android/Chrome: Install). It opens full-screen with an app bar, works offline (`sw.js`) and has shortcuts to Log, Buildings and Live.
- **Set up once**: building, school or division, usual commute and everyday habits. These become *routines*: the app asks about them each day they apply, up to 7 days back, and counts only what you confirm.
- **One-tap log**: the round + button opens a sheet with 12 common actions.
- **Departments**: leaderboards and quarterly tables for schools and divisions as well as buildings.
- **Widgets**: `widget.html?scope=campus|building|dept&name=…&size=s|m|l&theme=dark|light` — embed with an iframe; refreshes every 10 minutes. Build one on the *For the Office* page.
- **Lobby screen**: `display.html?building=…` (or `?dept=…`, `&sec=12`) — full-screen rotating slides with goals, leaderboard, live air quality and a QR code to join.

Note: real iOS/Android home-screen widgets need a native app; the installable web app plus these web widgets cover the same need without app-store review.

## Data sources
JHU 2026 Progress Report (calendar-2025 data) and earlier annual reports, The Climate Registry JHU 2025 Emissions Report, JHU recycling and student-org pages, JHU Transportation Services, EPA Emission Factors Hub 2025, Our World in Data / Poore & Nemecek 2018 (median kg CO2e per 100 g protein). Full links are in the site footer.

Not an official Johns Hopkins University product.

## Live data, buildings and quarterly reports

- **Live**: weather and air quality from Open-Meteo, a Leaflet campus map of JHU buildings (OpenStreetMap) and Maryland BEPS covered buildings, and JHU sustainability news.
- **Buildings**: every logged action counts for the student's building; leaderboards by week, quarter and all time. Each building profile has a slot for metered energy data (`data/meters/`).
- **Reports**: published automatically each quarter as a web page, a LaTeX PDF and open CSV files in `reports/<YYYY-Qn>/`.

### Switching on campus-wide totals (one-time, about 5 minutes)
1. Create a free project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → Run.
3. Project Settings → API → copy the Project URL and the anon public key into `js/config.js`.

Then run `supabase/migrations/002_green_jays_2.sql`. Entries carry a random device code and no name. Sharing is off until a person turns it on. The database recalculates every number, limits each device to 40 entries a day, and shows a group only when 10 or more people are in it. See [docs/DATABASE.md](docs/DATABASE.md) and [docs/PRIVACY.md](docs/PRIVACY.md).

### Automation
`.github/workflows/open-data.yml` runs daily: it refreshes `data/buildings.json`, `data/covered_buildings.json` and `data/news.json`, and on the first run after a quarter ends it publishes that quarter's report. Run it by hand from the Actions tab; enter a quarter such as `2026-Q4` to force a report.

## Student-life content

| File | What it holds |
|---|---|
| `campus/data.js` | Links, phone numbers, buildings, key semester dates. Update `reviewed` after each check. |
| `campus/guides.js` | Step-by-step guides |
| `campus/hours.js` | Opening hours by date range. Copy only from official pages; outside those dates the app says "Check hours". |
| `campus/ui.js` → `TERMS` | First and last day of classes for each term |
| `data/campus_events.json` | Hopkins Groups events, refreshed every 2 hours by `campus-events.yml` |

`link-check.yml` checks every link on the 1st of each month and opens an issue if any fail. Push reminders run as Netlify functions from the [blue-jay-buddy](https://github.com/sahiljangra12/blue-jay-buddy) repository (`blue-jay-buddy.netlify.app/api/*`), so keep that site running.

## Code layout
- `index.html` — page structure
- `css/app.css` — main stylesheet · `css/campus.css` — student-life stylesheet, loaded inside shadow roots so the two never clash
- `js/app.js` — interface, router and logic · `js/data.js` — storage and database sync · `js/config.js` — database keys
- `campus/ui.js` — student-life screens and sheets · `campus/tools.js` — study tools, emergency card, map, backup, feedback · `campus/near.js` — nearest shuttle stops · `campus/live.js` — weather, shuttle and event feeds · `campus/canvas.js`, `campus/import.js` — Canvas calendar file and SIS schedule readers
- `widget.html`, `display.html` — embeddable widget and lobby screen (self-contained)

- `js/boot.js` — theme, demonstration mode · `js/shell.js` — sidebar and Today · `lab/` — impact engine, statistics, Research Lab

## Run and test
```
python3 -m http.server 8101     # open http://localhost:8101
python3 tests/verify.py         # every check, one command
```
Details: [setup](docs/SETUP.md) · [deployment](docs/DEPLOYMENT.md) · [rollback](docs/ROLLBACK.md) · [maintenance](docs/MAINTENANCE.md)

More: [architecture](docs/ARCHITECTURE.md) · [features](docs/FEATURES.md) · [design](docs/DESIGN.md) · [data sources](docs/DATA_SOURCES.md) · [research methods](docs/RESEARCH.md) · [test report](docs/TESTING.md) · [accessibility](docs/ACCESSIBILITY.md) · [performance](docs/PERFORMANCE.md) · [limits](docs/LIMITATIONS.md) · [changes](docs/CHANGELOG.md)

When you change a file, raise the version in `index.html` (`?v=`), `js/shell.js` and `sw.js`.
