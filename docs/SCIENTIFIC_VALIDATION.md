# Scientific validation

## What was wrong

The proposal drew stations inside halls. The older difference-in-differences method reshuffled all sites together. For 4 halls with 2 of 4 stations that counts 12,870 draws, when only 1,296 could have happened. The Research Lab now has an option for groups drawn inside blocks and warns when it is not used. The older method stays for studies that assign whole sites.

## Method

Average change per station, averaged within hall, then over halls. Two-sided p-value from every draw that could have happened. The 95% interval holds every constant effect the test does not reject, solved exactly for each draw. Above 200,000 draws it samples 19,999 with a recorded seed and reports the simulation error.

## Checked against Python

`tests/make_reference_pilot.py` was written from the analysis plan. It finds the interval by a different route, repeated bisection. Twelve datasets: improvement, no effect, worsening, no variation, missing periods, an incomplete hall, a station with no baseline, unequal halls, a very small sample, two halls, unequal weights, five halls. Compared: estimates, p-values, intervals, follow-up, one single week, hall-adjusted and baseline-adjusted models (statsmodels), weighted versions, each hall left out. All agree within 1 part in a million.

## Checked by its own logic

- Effects just inside the interval are accepted and just outside are rejected.
- Sampled draws agree with the exact answer. The same seed gives the same answer.
- Over 3,000 seeds, all six ways to split a hall come up about equally often.
- In simulated studies with no effect, 5% give a false alarm.
- The exported Python file, run outside the app, repeats every number in all three simulated outcomes.

## Study size

With 4 halls, 16 stations and our guesses about variation, a change of about 9 points is found 8 times in 10. A 5-point change is found about 1 time in 3. The guesses are listed in the app and can be changed.

## Limits

- Four halls. The result would describe those halls.
- The interval assumes the effect is the same at every station.
- The models for comparison assume roughly bell-shaped errors with few degrees of freedom.
- No statistician has reviewed this yet.
- Every dataset so far is made up.
