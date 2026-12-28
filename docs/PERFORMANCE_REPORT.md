# Performance report, version 3.0

Lighthouse on this build machine, December 28, 2026: phone settings, slow 4G, processor slowed four times, two cores shared with other tests. Lab numbers, not real visits. Response to taps (INP) needs real visits and was **not measured**. Blocking time stands in for it.

| Page | Score | Largest content, s | Layout shift | Blocking time, ms |
|---|---|---|---|---|
| Today | 97 | 2.4 | 0 | 96 |
| My impact | 68 | 4.0 | 0 | 782 |
| Which bin | 87 | 3.6 | 0 | 180 |
| Research Lab | 73 | 3.9 | 0 | 588 |
| Campus performance | 76 | 4.2 | 0 | 416 |
| Living Lab | 81 | 4.3 | 0 | 254 |
| For reviewers | 93 | 3.0 | 0 | 144 |
| Pilot workspace | 81 | 2.8 | 0 | 584 |

**Against the targets.** Layout shift under 0.1: met everywhere. Largest content under 2.5 s: met on Today only. Inner pages opened directly on slow 4G miss it. After the first visit the saved copy opens at once.

First-load code is 114 KB compressed. Pilot code loads only on pilot pages. The study-size simulation runs in a worker.
