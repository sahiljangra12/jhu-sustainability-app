# Maintenance

| When | What | Where |
|---|---|---|
| Monthly | Read the "Broken links" issue, fix or replace links | `campus/data.js`, `campus/guides.js` |
| Each semester | Hours, term dates, phone numbers. Then change `reviewed` | `campus/hours.js`, `campus/ui.js` → `TERMS`, `campus/data.js` |
| Each year, about February | New JHU progress figures, each with a source | `data/institutional.json` |
| Each year | New EPA factors. Raise `METHOD`, update the SQL copy, run the tests | `lab/factors.js`, `supabase/migrations` |
| Each year | Living Lab dates and amounts | `lab/pages.js`, `index.html` |
| When a job fails | Open Actions, read the log. The app keeps showing the last good copy | `.github/workflows` |

## Common problems

- **Shuttles show nothing.** The JHU TransLoc feed may be down or changed. See `campus/live.js`.
- **Reminders stop.** Check that `blue-jay-buddy.netlify.app` is up.
- **A phone shows an old version.** The three version numbers do not match.

## Safe changes

Work on a branch, run `python3 tests/verify.py`, read the result, then merge.
