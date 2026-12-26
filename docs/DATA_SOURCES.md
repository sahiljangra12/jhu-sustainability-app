# Data sources

The app reads the same list from `data/registry.json` and shows it, with freshness, on the Data page. Edit the JSON, then this table.

| Data | From | Refreshed | Label in the app | Terms | Limits |
|---|---|---|---|---|---|
| Weather now and next 12 hours | [Open-Meteo](https://open-meteo.com/) | Every visit, kept 15 minutes | Live | CC BY 4.0 | A weather model, not a station on campus. |
| Air quality now | [Open-Meteo (CAMS model)](https://open-meteo.com/en/docs/air-quality-api) | Every visit, kept 15 minutes | Estimated | CC BY 4.0 | Modeled, not a sensor reading. |
| Shuttle positions and arrivals | [JHU TransLoc feed](https://jhu.transloc.com/) | Every 30 seconds while the page is open | Live | Public feed, terms not stated | Arrivals are predictions. The feed can stop without notice. |
| JHU building outlines | [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | Daily | Recently updated | ODbL 1.0 | Volunteer-mapped. Names can lag behind the campus. |
| Bins, water, bike racks and other spots | [OpenStreetMap contributors, JHU Office of Climate & Sustainability](https://www.openstreetmap.org/copyright) | Daily | Recently updated | ODbL 1.0 | Volunteer-mapped, so many bins and fountains are missing. Absence on the map is not absence on campus. |
| Maryland covered buildings | [Maryland Department of the Environment](https://opendata.maryland.gov/) | Daily | Recently updated | Maryland open data | Does not say who owns a building or how much energy it uses. |
| Green events | [JHU Office of Climate & Sustainability calendar](https://sustainability.jhu.edu/events/) | When the Office site can be reached | Recently updated | Links to the Office | The Office site refuses automated servers, so refreshes can lag. |
| Hopkins Groups events | [Hopkins Groups](https://jhu.campusgroups.com/events) | Every 2 hours | Recently updated | Links to Hopkins Groups | Only events marked public. |
| Sustainability news | [JHU Office of Climate & Sustainability](https://sustainability.jhu.edu/news/) | When the Office site can be reached | Recently updated | Links to the publisher | Headlines only. |
| University targets and results | [Johns Hopkins University, The Climate Registry](https://sustainability.jhu.edu/who-we-are/our-progress/progressreport-2026/) | Once a year, by hand | Historical | Quoted figures with links | Whole university only. Reporting periods changed in 2024. |
| Emission factors | [US EPA; Poore & Nemecek (2018)](https://www.epa.gov/climateleadership/ghg-emission-factors-hub) | When a new edition is reviewed | Verified | Public domain; quoted medians | Averages, not Baltimore measurements. |
| Activities people log | [People using Green Jays](#tracker) | As it happens | Self-reported | Yours | Self-reported and self-selected. Not evidence of campus-wide change. |

## Labels

| Label | Meaning |
|---|---|
| Live | Fetched while you look at it |
| Recently updated | Copied by a scheduled job. The date is shown |
| Historical | Published figures for past years |
| Estimated | Comes from a model or an average |
| Self-reported | Someone tapped a button |
| Verified | Checked against the source document by hand |
| Unavailable | We have no figure, so none is shown |

## How a refresh is protected

1. `scripts/fetch_open_data.py` retries and writes to a temporary file first.
2. `scripts/validate_data.py --restore` checks types, ranges, duplicates, positions near campus, and sudden drops in size.
3. A file that fails goes back to the last good version. `data/status.json` records what happened, and the Data page shows it.
