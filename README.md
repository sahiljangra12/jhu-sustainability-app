# Green Jays — JHU Sustainability App

A no-login sustainability app for the Johns Hopkins community and the JHU Office of Climate & Sustainability. Static files on GitHub Pages; installs on phones like an app.

## Sections
- **Home** — headline progress, quick actions, the Climate Action and Sustainability Plan timeline
- **Campus data** — goal rings (clean power, waste, emissions), 2025 emissions breakdown with market/location-based toggle, transport, dining, labs
- **Green guide** — campus-aware "which bin?" search, special items, car-free transport, low-waste food and moving tips
- **My impact** — trip/meal/habit tracker with weekly chart, streak and challenges (stored in the browser's localStorage)
- **Get involved** — 18 green student groups filterable by campus, yearly events, internships, grants, Green Labs, newsletter

## Phone app, automation and widgets
- **Install**: open the site on a phone → *Add to Home Screen* (iPhone: Share menu; Android/Chrome: Install). It opens full-screen with an app bar, works offline (`sw.js`) and has shortcuts to Log, Buildings and Live.
- **Set up once**: building, school or division, usual commute and everyday habits. These become *routines* that log themselves each day they apply (missed days are filled in up to 7 days back). Routines can be paused from the tracker.
- **One-tap log**: the round + button opens a sheet with 12 common actions.
- **Departments**: leaderboards and quarterly tables for schools and divisions as well as buildings.
- **Widgets**: `widget.html?scope=campus|building|dept&name=…&size=s|m|l&theme=dark|light` — embed with an iframe; refreshes every 10 minutes. Build one on the *For the Office* page.
- **Lobby screen**: `display.html?building=…` (or `?dept=…`, `&sec=12`) — full-screen rotating slides with goals, leaderboard, live air quality and a QR code to join.

Note: real iOS/Android home-screen widgets need a native app; the installable web app plus these web widgets cover the same need without app-store review.

## Data sources
JHU 2026 Progress Report (calendar-2025 data) and earlier annual reports, The Climate Registry JHU 2025 Emissions Report, JHU recycling and student-org pages, JHU Transportation Services, EPA (400 g CO2/mile), Our World in Data / Poore & Nemecek 2018 (median kg CO2e per 100 g protein). Full links are in the site footer.

Not an official Johns Hopkins University product.

## Live data, buildings and quarterly reports

- **Live**: weather and air quality from Open-Meteo, a Leaflet campus map of JHU buildings (OpenStreetMap) and Maryland BEPS covered buildings, and JHU sustainability news.
- **Buildings**: every logged action counts for the student's building; leaderboards by week, quarter and all time. Each building profile has a slot for metered energy data (`data/meters/`).
- **Reports**: published automatically each quarter as a web page, a LaTeX PDF and open CSV files in `reports/<YYYY-Qn>/`.

### Switching on campus-wide totals (one-time, about 5 minutes)
1. Create a free project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → Run.
3. Project Settings → API → copy the Project URL and the anon public key into `js/config.js`.

Students stay anonymous: each device creates a random code. The database accepts writes only through `log_entry()`, recalculates every number on the server, limits each device to 40 entries a day, and exposes only aggregate views.

### Automation
`.github/workflows/open-data.yml` runs daily: it refreshes `data/buildings.json`, `data/covered_buildings.json` and `data/news.json`, and on the first run after a quarter ends it publishes that quarter's report. Run it by hand from the Actions tab; enter a quarter such as `2026-Q4` to force a report.

## Code layout
- `index.html` — page structure only
- `css/app.css` — the one stylesheet for the app
- `js/app.js` — interface and logic · `js/data.js` — storage and database sync · `js/config.js` — database keys
- `widget.html`, `display.html` — embeddable widget and lobby screen (self-contained)
