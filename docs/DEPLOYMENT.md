# Deployment

GitHub Pages publishes the `main` branch at https://sustainability.sahillab.com. Never change `CNAME` or `.github/workflows/protect-cname.yml` as part of a release. Merging is deploying.

1. Check that the Tests workflow passed on the pull request in all three browsers.
2. Open the app locally and look at Today, My impact, Map, Research Lab and Living Lab.
3. Get a clear yes from the owner.
4. Merge into `main`. Scheduled jobs commit data to `main`, so take their version if `data/` conflicts.
5. Wait about two minutes. Open the live site and check that `?v=52` is in the page source.
6. Open it on a phone that had the old version. Classes and entries must still be there.

**When you change a file later,** raise the number in four places: `?v=` in `index.html`, `V` in `js/shell.js`, `V` in `js/feel.js`, `V` in `sw.js`.

Netlify is not part of this. It serves the reminder functions from another repository. Do not redeploy it for app changes.

## Not switched on

The pilot database, research accounts and recruitment are off. Turning them on is not a deployment step. It needs an approved study, a faculty investigator, a data owner and approved storage.
