# QA report, version 3.0

Every number comes from a run. Online run: https://github.com/sahiljangra12/jhu-sustainability-app/actions/runs/52285023594 on commit `cf09b08`. Later commits change documents and download files only.

| Suite | Chromium | Firefox | WebKit |
|---|---|---|---|
| Existing features, 4 screen sizes | 464 passed | 464 passed | 464 passed |
| Version 2 features | 237 passed | 195 passed | 237 passed |
| New: reviewer pages, pilot, station, lessons | 240 passed | 237 passed | 237 passed |
| Offline, update from version 47 and back | 26 passed | 26 passed | 26 passed |
| Every page at 14 sizes, dark and light | 1,817 passed, with axe-core | 1,569 passed | 1,569 passed |

| Without a browser | Result |
|---|---|
| Calculations and statistics | 388 passed |
| Pilot engine, against Python | 932 passed |
| Database rules, on a throwaway PostgreSQL | 236 passed |
| Data checks | 14 passed |

No failures. No existing test was removed. Existing tests changed in three ways: the version number in the offline test, more pages and sizes in the layout test, two more pages in the speed test.

## Faults the tests found, now fixed

- An invalid cost broke the reports page.
- A tap on an answer button was lost when leaving the search box.
- Choosing the same backup file twice did nothing.
- The tour made phones scroll sideways.
- New form styles leaked into the Ask and Projects pages.
- Auditors could see which stations get messages.
- In the database, a rule for approving messages failed to run.

## NOT TESTED

- 3D campus in Firefox. The test machine has no 3D graphics there.
- Real phones, real screen readers, printing signs on paper, scanning a printed code, the in-page camera scanner.
- Live shuttle, weather and event services inside these tests. They use stand-ins.
- The pilot database on a real server.
- The R script in Firefox and WebKit runs. It ran in the Chromium run and matched.

## Review from 13 viewpoints

Done by the author, not by people in these roles.

| Viewpoint | Main concern | What we did |
|---|---|---|
| CALL reviewer | No partner has confirmed | Said on the first screen and the Team page |
| Sustainability director | Past audits may exist | Text says we found none published, and will ask |
| Facilities manager | Unsafe sorting | Stop rules on the audit page. The form says it is not permission |
| Custodial staff | Hidden extra work | Staff time is a cost line, shown as not measured |
| Faculty investigator | Student cannot lead research with people | Faculty role is required and marked missing |
| Statistician | Wrong set of random draws | Corrected and proven. Group names hidden from auditors |
| Ethics reviewer | App use taken as consent | Separate systems. Recruitment is off |
| Student participant | Being watched | No scan log. Messages never name people or floors |
| Student researcher | Hard to learn | Ten lessons, errors in plain words |
| Financial administrator | Benefits not in the budget | A benefits sheet shows the hours that still fit |
| Accessibility | New pages untested by people | Automated checks pass. Human tests listed as missing |
| Privacy | Role list looks like security | Labeled as a preview. Rules sit in the database |
| Reliability | Lost drafts | Drafts survive reload and offline use. Backup and restore |
