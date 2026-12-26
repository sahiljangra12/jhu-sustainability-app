/* Green Jays emission factor registry. One place for every factor used in a calculation.
   Rules: never edit a published version in place. Add a new version, bump METHOD, note the change in docs/METHODOLOGY.md. */
(function (root, make) { const m = make(); if (typeof module !== "undefined" && module.exports) module.exports = m; else root.GJFactors = m; })(typeof self !== "undefined" ? self : this, function () {
  const METHOD = "2.0.0";
  const GWP = { ch4: 28, n2o: 265, source: "IPCC AR5 100-year values, as listed in EPA GHG Emission Factors Hub 2025, Table 11" };
  const EPA = { name: "US EPA, GHG Emission Factors Hub 2025, Table 10 (business travel and employee commuting)", url: "https://www.epa.gov/climateleadership/ghg-emission-factors-hub", published: "2025-01-15", geography: "United States, national average", scope: "Tailpipe or operating emissions only. Fuel production, vehicle making and roads are not included." };
  const PN = { name: "Poore & Nemecek (2018), Science 360:987-992, medians per 100 g protein as published by Our World in Data", url: "https://ourworldindata.org/less-meat-or-sustainable-meat", published: "2018-06-01", geography: "Global, 119 countries", scope: "Farm to retail, including land-use change." };
  const co2e = (co2, ch4g, n2og) => co2 + ch4g * GWP.ch4 / 1000 + n2og * GWP.n2o / 1000;
  const T = (id, label, unit, co2, ch4, n2o, quality, limits) => ({ id, label, unit, co2, ch4, n2o, value: co2e(co2, ch4, n2o), factorUnit: "kg CO2e per " + unit, source: EPA, quality, limits });
  const travel = {
    car: T("epa25-car", "Passenger car, driving alone", "vehicle-mile", 0.297, 0.0059, 0.0053, "Published national average", "Your own car may use much more or less fuel."),
    suv: T("epa25-ldt", "SUV, minivan or pickup, driving alone", "vehicle-mile", 0.394, 0.0109, 0.0088, "Published national average", "Your own vehicle may use much more or less fuel."),
    bus: T("epa25-bus", "Bus", "passenger-mile", 0.066, 0.0046, 0.0019, "Published national average, used as a stand-in", "An average US bus with average riders. JHU and Baltimore services are not measured separately."),
    rail: T("epa25-transit-rail", "Light rail or metro", "passenger-mile", 0.093, 0.0075, 0.0010, "Published national average, used as a stand-in", "An average US system and grid mix, not Baltimore's own."),
    active: { id: "active-0", label: "Walking or cycling", unit: "mile", co2: 0, ch4: 0, n2o: 0, value: 0, factorUnit: "kg CO2e per mile", source: { name: "No tailpipe. Set to zero by definition of an operating-emissions boundary", url: "", published: "", geography: "Any", scope: "Food energy, making the bike and charging an e-scooter are not included." }, quality: "By definition", limits: "E-bikes and e-scooters use a small amount of electricity that is not counted." }
  };
  /* which registry row each travel choice uses */
  const MODES = {
    walk: { label: "Walked", f: "active" }, bike: { label: "Biked or scooted", f: "active" },
    shuttle: { label: "JHU shuttle", f: "bus" }, transit: { label: "MTA bus", f: "bus" }, circ: { label: "Free city or college bus", f: "bus" },
    rail: { label: "Light Rail or Metro", f: "rail" }, carpool: { label: "Carpool", f: "car", share: true },
    car: { label: "Drove alone (car)", f: "car" }, suv: { label: "Drove alone (SUV or truck)", f: "suv" }
  };
  const F = (id, label, value, low, high) => ({ id: "pn18-" + id, label, unit: "100 g protein", value, low, high, factorUnit: "kg CO2e per 100 g protein", source: PN, quality: "Peer-reviewed global median", limits: "Farms differ widely. Local or US production can sit far from the global median." });
  const food = {
    beef: F("beef", "Beef", 25, 9, 105), lamb: F("lamb", "Lamb", 20, 12, null), cheese: F("cheese", "Cheese", 8.4), pork: F("pork", "Pork", 6.5),
    chicken: F("chicken", "Chicken", 4.3), eggs: F("eggs", "Eggs", 3.8), fish: F("fish", "Farmed fish", 3.5), tofu: F("tofu", "Tofu", 1.6, null, 3.5),
    nuts: F("nuts", "Nuts", 0.8, null, 2.4), beans: F("beans", "Beans", 0.65), peas: F("peas", "Peas or lentils", 0.4, null, 0.8)
  };
  const PROTEIN_G = 25; /* grams of protein assumed in one meal */
  return { METHOD, GWP, travel, MODES, food, PROTEIN_G, co2e };
});
