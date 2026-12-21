/* Green Jays data layer: local storage first, synced to Supabase when configured. */
(function () {
  const C = window.GREENJAY_CONFIG || {};
  const KEY = "greenjay.v1";
  const live = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY);
  const base = (C.SUPABASE_URL || "").replace(/\/$/, "");
  const H = { apikey: C.SUPABASE_ANON_KEY, Authorization: "Bearer " + C.SUPABASE_ANON_KEY, "Content-Type": "application/json" };

  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() :
    "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); }));

  let S;
  try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { S = null; }
  if (!S || typeof S !== "object") S = {};
  if (!Array.isArray(S.entries)) S.entries = [];
  if (!S.device) S.device = uuid();
  if (typeof S.building !== "string") S.building = "";
  if (typeof S.dept !== "string") S.dept = "";
  if (!Array.isArray(S.routines)) S.routines = [];
  if (typeof S.lastAuto !== "string") S.lastAuto = "";
  S.entries.forEach(e => { if (!e.lid) e.lid = uuid(); if (e.synced === undefined) e.synced = false; });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  save();

  async function rpc(name, body) {
    const r = await fetch(base + "/rest/v1/rpc/" + name, { method: "POST", headers: H, body: JSON.stringify(body) });
    if (!r.ok) throw new Error((await r.text()).slice(0, 200));
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }
  async function get(path) {
    const r = await fetch(base + "/rest/v1/" + path, { headers: H });
    if (!r.ok) throw new Error(r.status + "");
    return r.json();
  }

  let syncing = false;
  async function sync() {
    if (!live || syncing || !navigator.onLine) return;
    syncing = true;
    try {
      for (const e of S.entries.filter(x => !x.synced && !x.failed && x.building)) {
        try {
          const id = await rpc("log_entry", { p_device: S.device, p_building: e.building, p_kind: e.k,
            p_detail: e.k === "trip" ? e.mode : e.k === "meal" ? e.p : e.h, p_miles: e.mi || 0,
            p_dept: e.dept || "", p_auto: !!e.auto, p_at: new Date(e.t).toISOString() });
          e.rid = id; e.synced = true;
        } catch (err) {
          if (/limit|bad/.test(err.message)) e.failed = true; else break;
        }
        save();
      }
    } finally { syncing = false; GJ.emit("sync"); }
  }

  const listeners = {};
  const GJ = window.GJ = {
    live, state: S, save,
    on(ev, f) { (listeners[ev] = listeners[ev] || []).push(f); },
    emit(ev, d) { (listeners[ev] || []).forEach(f => { try { f(d); } catch (e) { console.error(e); } }); },
    setBuilding(b) { S.building = b; save(); GJ.emit("change"); },
    setDept(d) { S.dept = d; save(); GJ.emit("change"); },
    setRoutines(r) { S.routines = r; save(); GJ.emit("change"); },
    add(e) { e.lid = uuid(); e.synced = false; e.building = e.building || S.building || ""; e.dept = e.dept ?? S.dept ?? ""; S.entries.unshift(e); S.entries = S.entries.slice(0, 500); save(); GJ.emit("change"); sync(); },
    async remove(lid) {
      const i = S.entries.findIndex(e => e.lid === lid); if (i < 0) return;
      const [e] = S.entries.splice(i, 1); save(); GJ.emit("change");
      if (live && e.rid) { try { await rpc("delete_entry", { p_device: S.device, p_id: e.rid }); } catch (err) {} }
    },
    pending() { return S.entries.filter(e => !e.synced && !e.failed && e.building).length; },
    sync,
    async buildingTotals() { return live ? get("building_totals?select=*") : null; },
    async deptTotals() { return live ? get("dept_totals?select=*") : null; },
    async buildingDaily(b) { return live ? get("building_daily?select=*&building=eq." + encodeURIComponent(b)) : null; },
    async campusTotals() { if (!live) return null; const r = await get("campus_totals?select=*"); return r[0] || null; },
    async daily() { return live ? get("daily_totals?select=*") : null; },
    async quarter(q) { return live ? get("quarterly_breakdown?select=*&quarter=eq." + encodeURIComponent(q)) : null; }
  };
  /* Routines: logged automatically once a day for the days they apply (back-fills up to 7 days). */
  const dk = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  GJ.runRoutines = function () {
    if (!S.routines.length || !S.building) return 0;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let start = new Date(today); start.setDate(start.getDate() - 6);
    if (S.lastAuto) { const l = new Date(S.lastAuto + "T00:00"); l.setDate(l.getDate() + 1); if (l > start) start = l; }
    let n = 0;
    for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
      for (const r of S.routines) {
        if (!r.on || !(r.days || []).includes(d.getDay())) continue;
        const t = new Date(d); t.setHours(12, 0, 0, 0);
        const at = Math.min(Date.now(), t.getTime());
        if (S.entries.some(e => e.auto && e.rid0 === r.id && dk(new Date(e.t)) === dk(d))) continue;
        const e = { ...r.entry, t: at, auto: true, rid0: r.id };
        e.lid = uuid(); e.synced = false; e.building = S.building; e.dept = S.dept || "";
        S.entries.unshift(e); n++;
      }
    }
    S.lastAuto = dk(today); S.entries.sort((a, b) => b.t - a.t); S.entries = S.entries.slice(0, 500); save();
    if (n) { GJ.emit("change"); sync(); }
    return n;
  };
  addEventListener("online", sync);
  setInterval(sync, 60000);
  setTimeout(sync, 1500);
})();
