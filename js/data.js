/* Green Jays data layer: local storage first. Entries go to the campus database only when it is configured AND the person switched sharing on.
   Storage version 2 (Green Jays 2.0): every entry carries the method version, an optional baseline and a confirmation status.
   The untouched version-1 data is kept under "greenjay.v1.bak"; GJ.rollback() restores it. */
(function () {
  const C = window.GREENJAY_CONFIG || {};
  const KEY = "greenjay.v1";
  const live = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY) && !window.GJ_DEMO;
  const I = window.GJImpact;
  const base = (C.SUPABASE_URL || "").replace(/\/$/, "");
  const H = { apikey: C.SUPABASE_ANON_KEY, Authorization: "Bearer " + C.SUPABASE_ANON_KEY, "Content-Type": "application/json" };

  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() :
    "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); }));

  const listeners = {};
  const emit = (ev, d) => (listeners[ev] || []).forEach(f => { try { f(d); } catch (e) { console.error(e); } });
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const raw0 = read(KEY); let S = null;
  try { S = JSON.parse(raw0 || "null"); } catch (e) { write(KEY + ".corrupt", raw0); }   /* never throw damaged data away */
  if (!S || typeof S !== "object" || Array.isArray(S)) S = {};
  /* fills in anything missing, so old, partial or foreign data can never break the app */
  function tidy() {
    if (!Array.isArray(S.entries)) S.entries = [];
    if (!S.device) S.device = uuid();
    if (typeof S.building !== "string") S.building = "";
    if (typeof S.dept !== "string") S.dept = "";
    if (!Array.isArray(S.routines)) S.routines = [];
    if (typeof S.lastAuto !== "string") S.lastAuto = "";
    if (typeof S.share !== "boolean") S.share = false;
    if (!S.usual || typeof S.usual !== "object") S.usual = { trip: "", meal: "" };
    if (!Array.isArray(S.answered)) S.answered = [];
    S.entries = S.entries.filter(e => e && typeof e === "object" && ["trip", "meal", "habit"].includes(e.k) && Number.isFinite(e.t));
    S.entries.forEach(e => { if (!e.lid) e.lid = uuid(); if (e.synced === undefined) e.synced = false; });
  }
  tidy();
  /* kg on an entry is always the estimated saving under the current method: signed, 0 when none is claimed */
  const kgOf = e => { const r = I.safe(e); return I.confirmed(e) && r.avoided != null ? r.avoided : 0; };
  const stamp = e => { e.kg = kgOf(e); e.method = I.registry.METHOD; return e; };
  /* v1 -> v2. Safe to run again: it only touches entries that have no method version. */
  function migrate() {
    if (S.v >= 2) return 0;
    if (S.entries.length && !read(KEY + ".bak")) write(KEY + ".bak", raw0);
    let n = 0;
    S.entries.forEach(e => { if (e.method) return; e.kgV1 = e.kg || 0; e.from1 = true; if (e.auto) e.status = "unconfirmed"; stamp(e); n++; });
    S.v = 2; S.moved = n; return n;
  }
  migrate();
  let okSave = true;
  const save = () => { const ok = write(KEY, JSON.stringify(S)); if (!ok && okSave) setTimeout(() => emit("full"), 0); okSave = ok; return ok; };
  save();
  /* another tab changed the log: take its version so neither tab overwrites the other */
  addEventListener("storage", ev => { if (ev.key !== KEY || !ev.newValue) return; try { const N = JSON.parse(ev.newValue); if (!N || !Array.isArray(N.entries)) return; Object.keys(S).forEach(k => { if (!(k in N)) delete S[k]; }); Object.assign(S, N); tidy(); emit("change"); } catch (e) {} });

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
    if (!live || !S.share || syncing || !navigator.onLine) return;
    syncing = true;
    try {
      for (const e of S.entries.filter(x => !x.synced && !x.failed && x.building && I.confirmed(x))) {
        try {
          const id = await rpc("log_entry_v2", { p_device: S.device, p_building: e.building, p_kind: e.k, p_baseline: e.base || "", p_people: e.n || 2, p_client: e.lid,
            p_detail: e.k === "trip" ? e.mode : e.k === "meal" ? e.p : e.h, p_miles: e.mi || 0,
            p_dept: e.dept || "", p_auto: !!e.routine, p_at: new Date(e.t).toISOString() });
          e.rid = id; e.synced = true;
        } catch (err) {
          if (/limit|bad/.test(err.message)) e.failed = true; else break;
        }
        save();
      }
    } finally { syncing = false; GJ.emit("sync"); }
  }

  const CAP = 5000;
  const GJ = window.GJ = {
    live, state: S, save, stamp,
    on(ev, f) { (listeners[ev] = listeners[ev] || []).push(f); },
    emit,
    setShare(v) { S.share = !!v; save(); GJ.emit("change"); if (v) sync(); },
    setUsual(k, v) { S.usual[k] = v; save(); GJ.emit("change"); },
    /* undo the 2.0 upgrade: puts the untouched version-1 data back */
    rollback() { const b = read(KEY + ".bak"); if (!b) return false; return write(KEY, b); },
    /* give earlier entries of one kind a baseline the person has just told us */
    applyBaseline(kind, base) { let n = 0; S.entries.forEach(e => { if (e.k === kind && !e.base) { e.base = base; stamp(e); e.synced = !!e.synced; n++; } }); save(); GJ.emit("change"); return n; },
    update(lid, patch) { const e = S.entries.find(x => x.lid === lid); if (!e) return null; const c = { ...e, ...patch }; if (I.safe(c).kind === "invalid") return null; Object.assign(e, patch); stamp(e); save(); GJ.emit("change"); if (I.confirmed(e)) sync(); return e; },
    setBuilding(b) { S.building = b; save(); GJ.emit("change"); },
    setDept(d) { S.dept = d; save(); GJ.emit("change"); },
    setRoutines(r) { S.routines = r; save(); GJ.emit("change"); },
    add(e) { e.lid = uuid(); e.synced = false; e.building = e.building || S.building || ""; e.dept = e.dept ?? S.dept ?? ""; stamp(e); S.entries.unshift(e); S.entries.sort((a, b) => b.t - a.t); if (S.entries.length > CAP) S.entries.length = CAP; save(); GJ.emit("change"); sync(); return e; },
    restore(e) { if (S.entries.some(x => x.lid === e.lid)) return; e.synced = false; delete e.rid; S.entries.push(e); S.entries.sort((a, b) => b.t - a.t); save(); GJ.emit("change"); sync(); },
    async remove(lid) {
      const i = S.entries.findIndex(e => e.lid === lid); if (i < 0) return null;
      const [e] = S.entries.splice(i, 1); save(); GJ.emit("change");
      if (live && e.rid) { try { await rpc("delete_entry", { p_device: S.device, p_id: e.rid }); } catch (err) {} }
      return e;
    },
    pending() { return S.entries.filter(e => !e.synced && !e.failed && e.building && I.confirmed(e)).length; },
    sync,
    /* erase what this device shared; entries stay on the device */
    async leave() { if (!live) return 0; const n = await rpc("delete_device", { p_device: S.device }); S.share = false; S.entries.forEach(e => { e.synced = false; delete e.rid; }); save(); GJ.emit("change"); return n; },
    async buildingTotals() { return live ? get("safe_building_totals?select=*") : null; },
    async deptTotals() { return live ? get("safe_dept_totals?select=*") : null; },
    async buildingDaily(b) { return null; /* daily figures for one building could single people out */ },
    async campusTotals() { if (!live) return null; const r = await get("safe_campus_totals?select=*"); return r[0] || null; },
    async daily() { return null; },
    async quarter(q) { return live ? get("safe_quarterly_actions?select=*&quarter=eq." + encodeURIComponent(q)) : null; }
  };
  /* Routines never log themselves. They become questions ("Did you walk to campus on Monday?") for today and the 6 days before. */
  const dk = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  GJ.questions = function (now) {
    const n0 = now || new Date(), today = new Date(n0.getFullYear(), n0.getMonth(), n0.getDate()), out = [];
    if (!S.building) return out;
    const since = S.since ? new Date(S.since + "T00:00") : null;
    for (let i = 0; i < 7; i++) { const d = addDays(today, -i); if (since && d < since) break;
      for (const r of S.routines) { if (!r.on || !(r.days || []).includes(d.getDay())) continue; const id = r.id + "@" + dk(d);
        if (S.answered.includes(id) || S.entries.some(e => (e.routine === r.id || e.rid0 === r.id) && dk(new Date(e.t)) === dk(d))) continue;
        out.push({ id, r, day: dk(d), date: d, ago: i }); } }
    return out;
  };
  GJ.answer = function (q, yes) {
    S.answered.push(q.id); if (S.answered.length > 400) S.answered = S.answered.slice(-400);
    if (!yes) { save(); GJ.emit("change"); return null; }
    const e = { ...q.r.entry, routine: q.r.id, status: "confirmed", t: Math.min(Date.now(), new Date(q.date.getFullYear(), q.date.getMonth(), q.date.getDate(), 12).getTime()) };
    delete e.kg; if (!e.base && e.k !== "habit" && S.usual[e.k]) e.base = S.usual[e.k];
    return GJ.add(e);
  };
  GJ.dayKey = dk;
  addEventListener("online", sync);
  setInterval(sync, 60000);
  setTimeout(sync, 1500);
})();
