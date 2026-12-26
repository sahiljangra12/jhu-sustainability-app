# How impact is calculated

Method version 2.0.0. Code: `lab/factors.js`, `lab/impact.js`. Tests: `tests/unit.mjs`.

$$\text{saving} = \text{baseline emissions} - \text{actual emissions}$$

In words: what you would otherwise have done, minus what you did.

## Rules

1. No comparison given, no saving claimed.
2. If you would have done it anyway, the saving is zero.
3. If you did something worse than your comparison, the saving is negative and is shown.
4. Reusable cups, composting and similar habits are counted. They are not turned into carbon.
5. An automatic entry counts only after you confirm it.

## Travel

$$E = d \times \left(\mathrm{CO_2} + \frac{28\,\mathrm{CH_4}}{1000} + \frac{265\,\mathrm{N_2O}}{1000}\right)$$

In words: miles times the carbon dioxide, plus methane and nitrous oxide turned into the same unit.

| Travel | kg CO2e per mile | Per |
|---|---|---|
| Car | 0.29857 | Vehicle. Divided by people for a carpool |
| SUV or pickup | 0.39664 | Vehicle |
| Bus or shuttle | 0.06663 | Passenger |
| Rail | 0.09348 | Passenger |
| Walk, bike | 0 | Direct emissions only |

Source: EPA GHG Emission Factors Hub 2025, table 10, with AR5 warming values. These are US averages. They leave out fuel production and vehicle making. JHU shuttles are not measured separately.

## Food

Middle values across farms worldwide, per 100 g of protein: Poore and Nemecek, *Science*, 2018. One meal is taken as 25 g of protein. That portion is our assumption. The numbers rank foods. They do not describe one plate at a JHU dining hall.

## What changed from version 1

Version 1 gave every walk 0.40 kg a mile and compared every meal with beef. That overstated savings. Old entries are kept, their old figure is stored as `kgV1`, and they claim nothing until the person picks a comparison.

## What we never do

Add personal estimates into university totals, call an estimate a measurement, or use app activity as proof of less waste.
