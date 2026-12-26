/* Research projects: kept on this device in IndexedDB. The original file text is stored untouched; cleaned rows are always rebuilt from it.
   The demonstration uses memory only. */
(function () {
  const DEMO = window.GJ_DEMO, mem = new Map(); let db = null, tried = false, note = "";
  const open = () => new Promise(ok => { if (DEMO || tried) return ok(db); tried = true; let r; try { r = indexedDB.open("greenjays-lab", 1); } catch (e) { note = "This browser blocks storage. Projects last only until you close the page."; return ok(null); } r.onupgradeneeded = () => r.result.createObjectStore("projects", { keyPath: "id" }); r.onsuccess = () => { db = r.result; db.onversionchange = () => db.close(); ok(db); }; r.onerror = () => { note = "This browser blocks storage. Projects last only until you close the page."; ok(null); }; });
  const run = (mode, f) => open().then(d => d ? new Promise((ok, no) => { const t = d.transaction("projects", mode), q = f(t.objectStore("projects")); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(new Error(t.error && t.error.name === "QuotaExceededError" ? "This device is out of storage. Export a project and delete it, then try again." : "The project could not be saved.")); }) : null);
  window.GJStore = {
    note: () => DEMO ? "" : note,
    async all() { await open(); return (db ? await run("readonly", s => s.getAll()) : [...mem.values()].map(x => structuredClone(x))).sort((a, b) => b.updated - a.updated); },
    async get(id) { await open(); return db ? run("readonly", s => s.get(id)) : structuredClone(mem.get(id)); },
    async put(p) { p.updated = Date.now(); await open(); if (db) await run("readwrite", s => s.put(p)); else mem.set(p.id, structuredClone(p)); return p; },
    async del(id) { await open(); if (db) await run("readwrite", s => s.delete(id)); else mem.delete(id); }
  };
})();
