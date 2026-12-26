# Deployment

GitHub Pages publishes the `main` branch. Merging is deploying.

1. Check that the Tests workflow passed on `green-jays-2.0` in all three browsers.
2. Open the app locally and look at Today, My impact, Map, Research Lab and Living Lab.
3. Get a clear yes from the owner.
4. Merge into `main`. Scheduled jobs commit data to `main`, so take their version if `data/` conflicts.
5. Wait about two minutes. Open the live site and check that `?v=49` is in the page source.
6. Open it on a phone that had the old version. Classes and entries must still be there.

**When you change a file later,** raise the number in three places: `?v=` in `index.html`, `V` in `js/shell.js`, `V` in `sw.js`.

Netlify is not part of this. It serves the reminder functions from another repository. Do not redeploy it for app changes.
