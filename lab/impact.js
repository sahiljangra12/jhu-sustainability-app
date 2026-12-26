/* Green Jays impact engine. Pure functions: same input, same answer. No storage, no screen code.
   actual   = quantity x factor of what you did
   baseline = quantity x factor of what you would otherwise have done (only if you said so)
   avoided  = baseline - actual (can be negative) */
(function (root, make) { const m = make(typeof module !== "undefined" && module.exports ? require("./factors.js") : root.GJFactors); if (typeof module !== "undefined" && module.exports) module.exports = m; else root.GJImpact = m; })(typeof self !== "undefined" ? self : this, function (R) {
  const num = x => typeof x === "number" && isFinite(x);
  function tripKg(mode, miles, people) {
    const m = R.MODES[mode]; if (!m) throw new Error("Unknown travel choice: " + mode);
    if (!num(miles) || miles <= 0 || miles > 100) throw new Error("Miles must be above 0 and at most 100");
    let kg = miles * R.travel[m.f].value;
    if (m.share) { const n = people == null ? 2 : people; if (!Number.isInteger(n) || n < 2 || n > 8) throw new Error("A carpool has 2 to 8 people"); kg /= n; }
    return kg;
  }
  function mealKg(protein, grams) {
    const f = R.food[protein]; if (!f) throw new Error("Unknown food: " + protein);
    const g = grams == null ? R.PROTEIN_G : grams; if (!num(g) || g <= 0 || g > 200) throw new Error("Protein must be above 0 g and at most 200 g");
    return g / 100 * f.value;
  }
  /* Returns every number with where it came from. kind: "changed" (you named a different baseline),
     "existing" (you would have done this anyway), "activity" (no baseline given, so no saving is claimed). */
  function evaluate(e) {
    const out = { method: R.METHOD, unit: "kg CO2e", actual: null, baseline: null, avoided: null, kind: "activity", factors: [], self: true };
    if (e.k === "trip") {
      out.actual = tripKg(e.mode, e.mi, e.n); out.factors.push(R.travel[R.MODES[e.mode].f].id);
      if (e.base === "same") { out.baseline = out.actual; out.avoided = 0; out.kind = "existing"; }
      else if (e.base) { out.baseline = tripKg(e.base, e.mi, e.baseN); out.avoided = out.baseline - out.actual; out.kind = "changed"; out.factors.push(R.travel[R.MODES[e.base].f].id); }
    } else if (e.k === "meal") {
      out.actual = mealKg(e.p, e.g); out.factors.push(R.food[e.p].id);
      if (e.base === "same") { out.baseline = out.actual; out.avoided = 0; out.kind = "existing"; }
      else if (e.base) { out.baseline = mealKg(e.base, e.g); out.avoided = out.baseline - out.actual; out.kind = "changed"; out.factors.push(R.food[e.base].id); }
    } else if (e.k !== "habit") throw new Error("Unknown activity: " + e.k);
    return out;
  }
  const safe = e => { try { return evaluate(e); } catch (x) { return { method: R.METHOD, unit: "kg CO2e", actual: null, baseline: null, avoided: null, kind: "invalid", factors: [], error: x.message }; } };
  const confirmed = e => e.status !== "unconfirmed";
  /* Totals for a period. Unconfirmed entries are counted but never added to any total. */
  function summary(entries, from, to) {
    const s = { n: 0, unconfirmed: 0, invalid: 0, noBaseline: 0, actual: 0, avoided: 0, saved: 0, added: 0, days: new Set(), kinds: { changed: 0, existing: 0, activity: 0 }, cat: { trip: { n: 0, avoided: 0, actual: 0, miles: 0 }, meal: { n: 0, avoided: 0, actual: 0 }, habit: { n: 0 } } };
    for (const e of entries) {
      if (from != null && e.t < from || to != null && e.t >= to) continue;
      if (!confirmed(e)) { s.unconfirmed++; continue; }
      const r = safe(e); if (r.kind === "invalid") { s.invalid++; continue; }
      s.n++; s.kinds[r.kind]++; const c = s.cat[e.k]; c.n++;
      const d = new Date(e.t); s.days.add(d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate());
      if (e.k === "trip") c.miles += e.mi;
      if (r.actual != null) { s.actual += r.actual; c.actual += r.actual; }
      if (r.avoided != null) { s.avoided += r.avoided; c.avoided += r.avoided; if (r.avoided > 0) s.saved += r.avoided; else s.added -= r.avoided; }
      else if (e.k !== "habit") s.noBaseline++;
    }
    s.days = s.days.size; return s;
  }
  /* The same thing logged twice within two minutes is almost always a double tap. */
  function duplicate(entries, e, ms) {
    const w = ms == null ? 120000 : ms;
    return entries.some(x => Math.abs(x.t - e.t) < w && x.k === e.k && x.mode === e.mode && x.mi === e.mi && x.p === e.p && x.h === e.h && !x.routine);
  }
  /* What-if: change some trips a week. Potential, never counted as done. */
  function potential({ mode, base, miles, perWeek, weeks }) { const a = evaluate({ k: "trip", mode, base, mi: miles }); return { perTrip: a.avoided, total: a.avoided * perWeek * weeks, method: R.METHOD }; }
  const show = kg => { const a = Math.abs(kg); return a === 0 ? "0" : a < 0.1 ? kg.toFixed(2) : a < 10 ? kg.toFixed(1) : Math.round(kg).toLocaleString("en-US"); };
  return { evaluate, safe, summary, duplicate, potential, tripKg, mealKg, confirmed, show, registry: R };
});
