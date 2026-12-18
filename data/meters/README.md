# Building meter data (slot)

When the Office of Climate & Sustainability or Facilities shares metered data, add one file per building here,
named by the building id in `data/buildings.json` (for example `gilman-hall.json`):

```json
{
  "building": "gilman-hall",
  "source": "JHU Facilities & Real Estate",
  "unit": "kWh",
  "monthly": [ {"month": "2026-01", "electricity_kwh": 0, "gas_therms": 0, "steam_klb": 0, "chw_tonhr": 0} ]
}
```

The Buildings page charts these automatically. Until a file exists, the page shows an empty, labelled slot.
