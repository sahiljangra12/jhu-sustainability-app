# Performance report

Lighthouse 13.9, mobile settings (slow 4G, processor slowed four times), run on a test machine on December 26, 2026. These are lab figures. They do not describe what students see on real phones.

| Page | Score | Largest item shown | Layout shift | Blocking time | Downloaded |
|---|---|---|---|---|---|
| home | 98 | 2.3 s | 0.023 | 42 ms | 331 KB |
| #tracker | 87 | 3.9 s | 0.014 | 145 ms | 330 KB |
| #guide | 88 | 3.8 s | 0.014 | 75 ms | 330 KB |
| #lab | 90 | 3.6 s | 0.013 | 48 ms | 375 KB |
| #insights | 92 | 3.3 s | 0.013 | 35 ms | 350 KB |
| #living | 90 | 3.6 s | 0.013 | 99 ms | 343 KB |

Best practices 96 and search 100 on every page. The four missing points come from weather and photo addresses that the test machine cannot reach.

First load needs 113 KB of code, compressed. Research Lab, the map library and the performance pages load only when opened.

Home reaches the "good" mark for the largest item (2.5 s). The other pages take 3.3 to 3.9 s on this slow profile when opened directly. Inside the app they open from code already on the phone.

**Budgets in the tests:** accessibility 95 or more, layout shift under 0.1, first-load code under 260 KB.
