# Architecture

Green Jays is a static web app. Browsers load plain HTML, CSS and JavaScript from GitHub Pages. There is no build step and no server of our own.

```
index.html
 ├─ js/boot.js      theme, demonstration mode, on-demand loading (runs first)
 ├─ js/config.js    settings. Database address is empty by default
 ├─ js/data.js      saved entries, upgrade from version 1, optional database sync
 ├─ js/app.js       pages, router, map, bin search, tracker, groups
 ├─ js/shell.js     sidebar, workspaces, Today, recent pages, demo tour
 ├─ js/feel.js      sliding thumbs, chart reading, loads js/campus3d.js when needed
 ├─ campus/*.js     student life, drawn inside a shadow root so styles do not clash
 └─ lab/*.js        impact, statistics, projects, insights, assistant. Loaded when first opened
sw.js               offline copy
```

## Pages and addresses

Every page is a hash address, such as `#shuttles` or `#lab/projects/<id>`. All addresses from version 1 still work. An unknown address opens Today. `#more` opens the menu.

## Where data lives

| Data | Place |
|---|---|
| Impact entries, settings | `localStorage`, key `greenjay.v1` (format version 2) |
| Classes, deadlines, favorites | `localStorage`, keys starting `bjb-`, unchanged from Blue Jay Buddy |
| Research projects and datasets | IndexedDB, `greenjays-lab` |
| Shared totals | Supabase, only if set up and only if a person turns sharing on |
| Push reminders | Functions on `blue-jay-buddy.netlify.app`. Keep that site running |

## Demonstration mode

`?demo=1` swaps browser storage for a copy in memory and blocks every request that is not a plain read. Closing the tab removes everything. `tests/features.py` checks that real data stays the same and nothing is sent.

## Scheduled jobs

| Workflow | When | What |
|---|---|---|
| `campus-events.yml` | Every 2 hours | Hopkins Groups events |
| `open-data.yml` | Daily | Buildings, places, news, quarterly report |
| `link-check.yml` | Monthly | Outside links. Opens an issue if any fail |
| `ci.yml` | On code changes | Tests. Never deploys |
