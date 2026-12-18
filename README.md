# Green Jay — JHU Sustainability App

A no-login web app for the Johns Hopkins community, built as one static `index.html` (works on GitHub Pages). Frosted-glass bento design over Homewood campus photos.

## Sections
- **Home** — headline progress, quick actions, the Climate Action and Sustainability Plan timeline
- **Campus data** — goal rings (clean power, waste, emissions), 2025 emissions breakdown with market/location-based toggle, transport, dining, labs
- **Green guide** — campus-aware "which bin?" search, special items, car-free transport, low-waste food and moving tips
- **My impact** — trip/meal/habit tracker with weekly chart, streak and challenges (stored in the browser's localStorage)
- **Get involved** — 18 green student groups filterable by campus, yearly events, internships, grants, Green Labs, newsletter

## Data sources
JHU 2025 Progress Report (calendar-2024 data), The Climate Registry JHU 2025 Emissions Report, JHU recycling and student-org pages, JHU Transportation Services, EPA (400 g CO2/mile), Our World in Data / Poore & Nemecek 2018 (median kg CO2e per 100 g protein). Full links are in the site footer.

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
