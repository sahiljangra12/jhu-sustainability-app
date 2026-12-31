/* Green Jays shell: sidebar and workspaces, the Today screen's own choices, on-demand loading of the research side, demonstration mode. */
(function () {
  const A = window.GJApp, GJ = window.GJ, { $, $$, esc, P, savePrefs, toast } = A, V = window.GJVer = "?v=52", DEMO = window.GJ_DEMO;
  const I = {
    today: '<path d="M4 11l8-7 8 7M6 10v10h4v-6h4v6h4V10"/>', campus: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5"/>', classes: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3v4M16 3v4"/>', shuttles: '<rect x="4" y="4" width="16" height="13" rx="2.5"/><path d="M4 11h16M7.5 20v-3M16.5 20v-3"/>', food: '<path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18M17 3c-2 2-2 6 0 8v10"/>', whatson: '<path d="M4 7h16v4a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v11"/>', health: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.500A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>', services: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.5-2 5.5-2 6 0M14 10h4M14 14h4"/>', places: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>', safety: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4"/>', howto: '<path d="M5 4h11l3 3v13H5zM8 10h8M8 14h8"/>',
    map: '<path d="M9 4l-5 2v14l5-2 6 2 5-2V4l-5 2-6-2zM9 4v14M15 6v14"/>', buildings: '<path d="M4 20V8l8-4 8 4v12M4 20h16M9 20v-5h6v5M8 10h.01M12 10h.01M16 10h.01"/>', guide: '<path d="M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13"/>', emissions: '<path d="M4 20V4M4 20h16M7 8l4 5 3-2 5 5"/>', waste: '<path d="M7 9l3-5 3 5M17 15l-3 5-3-5M4 15h6M20 15h-3l-3-5"/>', impact: '<path d="M5 19c0-8 6-14 15-14-1 9-7 15-15 14zM5 19l7-7"/>', people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5.500a3 3 0 0 1 0 5.600M18 14.500c2 .8 3 2.6 3 5.5"/>', lab: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9"/>', pilot: '<path d="M12 21V11M12 11c0-4 3-7 7-7 0 4-3 7-7 7zM12 14c0-3-2-5-6-5 0 3 2 5 6 5z"/>', analyze: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>', methods: '<path d="M6 4h12l-6 8 6 8H6"/>', data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 4 14 4 14 0V6M5 12c0 4 14 4 14 0"/>', ask: '<path d="M4 5h16v11H9l-5 4z"/>', reports: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/>', office: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>', log: '<path d="M12 5v14M5 12h14"/>', water: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>', bike: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-8h5l3 8M13 8l-2 8"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.5-4.5"/>', gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.600l2.2 2.200M16.2 16.200l2.2 2.200M5.6 18.400l2.2-2.200M16.2 7.800l2.2-2.2"/>', fold: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M9.5 5v14"/>'
  };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  /* ---- workspaces ---- */
  const WS = {
    life: ["Student life", [["home", "Today", "today"], ["campus", "Campus", "campus"], ["classes", "Classes", "classes"], ["shuttles", "Shuttles", "shuttles"], ["food", "Food", "food"], ["whatson", "Events and rec", "whatson"], ["places", "Find a building", "places"], ["safety", "Safety", "safety"], ["health", "Health", "health"], ["services", "Services", "services"], ["howto", "How-to guides", "howto"]]],
    smart: ["Smart campus", [["live", "Campus map", "map"], ["buildings", "Buildings", "buildings"], ["guide", "Which bin?", "guide"], ["footprint", "Emissions", "emissions"], ["waste", "Waste, food, transport", "waste"], ["data", "Data sources", "data"]]],
    impact: ["My impact", [["tracker", "My impact", "impact"], ["involved", "Community", "people"], ["methods", "Methods", "methods"]]],
    lab: ["Research Lab", [["lab", "Overview", "lab"], ["lab/projects", "My projects", "howto"], ["lab/pilot", "Waste pilot plan", "pilot"], ["lab/analyze", "Analyze a dataset", "analyze"], ["living", "Living Lab proposal", "campus"], ["review", "For reviewers", "guide"], ["pilot", "Pilot workspace", "analyze"], ["lab/learn", "Lessons", "howto"], ["methods", "Methods", "methods"]]],
    inst: ["Campus performance", [["insights", "Dashboard", "analyze"], ["reports", "Quarterly reports", "reports"], ["office", "Widgets and screens", "office"], ["data", "Data sources", "data"]]]
  };
  let ws = "life"; const side = $("#side");
  function drawSide(cur) {
    const own = Object.keys(WS).filter(k => WS[k][1].some(x => x[0] === cur)); if (own.length && !own.includes(ws)) ws = own[0];
    side.innerHTML = `<a class="sbrand" href="#home"><img src="icons/mark.svg" alt="" width="34" height="34"><span><b>Green Jays</b><small>by Sahil Lab</small></span></a>
      <label class="swrap"><span class="vh">Workspace</span><select id="wsPick" aria-label="Workspace">${Object.entries(WS).map(([k, w]) => `<option value="${k}"${k === ws ? " selected" : ""}>${w[0]}</option>`).join("")}</select></label>
      <nav aria-label="${esc(WS[ws][0])}">${WS[ws][1].map(([h, t, i]) => `<a href="#${h}" title="${esc(t)}"${h === cur ? ' aria-current="page"' : ""}>${svg(i)}<span>${esc(t)}</span></a>`).join("")}</nav>
      <div class="sfoot"><button type="button" data-find2 title="Search">${svg("search")}<span>Search</span></button><a href="#ask" title="Ask Green Jays"${cur === "ask" ? ' aria-current="page"' : ""}>${svg("ask")}<span>Ask Green Jays</span></a><button type="button" data-set title="Settings">${svg("gear")}<span>Settings</span></button><button type="button" data-fold title="Collapse or expand the sidebar" aria-label="Collapse or expand the sidebar" aria-expanded="${P.side !== false}">${svg("fold")}<span>Collapse</span></button></div>`;
    $("#wsPick").addEventListener("change", e => { ws = e.target.value; location.hash = "#" + WS[ws][1][0][0]; drawSide(WS[ws][1][0][0]); });
    side.querySelector("[data-find2]").addEventListener("click", () => window.GJCampus.search());
    side.querySelector("[data-set]").addEventListener("click", () => { location.hash = "#settings"; });
    side.querySelector("[data-fold]").addEventListener("click", () => { P.side = P.side === false; savePrefs(); document.documentElement.classList.toggle("sidemin", P.side === false); drawSide(cur); side.querySelector("[data-fold]").focus(); setTimeout(() => dispatchEvent(new Event("resize")), 260); });
  }
  /* ---- on-demand research side ---- */
  const NEED = { lab: ["stats", "data", "store", "kit", "research", "pilot", "learn"], insights: ["data", "store", "kit", "insights"], ask: ["kit", "ask"], living: ["rules", "stats", "pcore", "kit", "review", "pages"], review: ["stats", "rules", "pcore", "pstore", "kit", "review"], station: ["stats", "rules", "pcore", "pstore", "kit", "review"], pilot: ["stats", "data", "rules", "pcore", "pexport", "pstore", "kit", "pilotws"], methods: ["kit", "pages"], data: ["kit", "pages"] };
  let turn = 0;
  async function openLab(h, sub) {
    const root = $("#" + h + "Root"), t = ++turn;
    try { await Promise.all(["css/lab.css", "css/pilot.css", ...NEED[h].map(f => `lab/${f}.js`)].map(f => window.GJLoad(f + V))); if (t !== turn) return; await window.GJPages[h](root, sub || ""); document.dispatchEvent(new CustomEvent("gj:drawn", { detail: h })); }
    catch (e) { if (t !== turn) return; console.error(e); root.innerHTML = `<div class="g t s12 in"><h3 class="lbl">This page did not load</h3><p class="mute">Check your connection and try again. The rest of the app still works.</p><button type="button" class="sbtn" data-again>Try again</button></div>`; root.querySelector("[data-again]").addEventListener("click", () => openLab(h, sub)); }
  }
  /* ---- Today ---- */
  const QA = { classes: ["Classes", "#classes", "classes", "b"], shuttles: ["Shuttles", "#shuttles", "shuttles", "b"], food: ["Food", "#food", "food", "b"], safety: ["Safety", "#safety", "safety", "r"], log: ["Log activity", "log", "log", "g"], bin: ["Which bin?", "#guide", "guide", "g"], water: ["Water refill", "place:water", "water", "g"], map: ["Campus map", "#live", "map", "g"], find: ["Find a building", "#places", "places", "b"], events: ["Green events", "#eventsCard", "whatson", "g"], research: ["Research", "#lab", "lab", "g"], ask: ["Ask", "#ask", "ask", "b"], health: ["Health", "#health", "health", "b"], services: ["Services", "#services", "services", "b"], bikes: ["Bike racks", "place:bikepark", "bike", "g"], perf: ["Performance", "#insights", "analyze", "g"] };
  const QSTD = ["classes", "shuttles", "food", "safety", "bin", "water", "log", "map"], MODS = { week: "Your week", campus3d: "Homewood in 3D", near: "Nearest bins, water and racks", plan: "Checklist, tonight and campus events", research: "Research", recent: "Recently opened", green: "Green events, progress, groups, news" };
  const quick = () => { const q = Array.isArray(P.quick) ? P.quick.filter(k => QA[k]) : []; return q.length ? q.slice(0, 8) : QSTD; };
  function drawToday() {
    $("#adq").innerHTML = quick().map(k => { const [t, to, i, c] = QA[k]; return to[0] === "#" ? `<a href="${to}" class="q-${c}"><span>${svg(i)}</span>${t}</a>` : `<button type="button" class="q-${c}" data-act="${to}"><span>${svg(i)}</span>${t}</button>`; }).join("");
    $$("#adq [data-act]").forEach(b => b.addEventListener("click", () => { const a = b.dataset.act; if (a === "log") $("#fab").click(); else nearest(a.slice(6)); }));
    const off = Array.isArray(P.off) ? P.off : []; $$("#apphome [data-mod]").forEach(m => { if (m.dataset.mod !== "recent") m.hidden = off.includes(m.dataset.mod); }); drawRecent();
  }
  function nearest(cat) { const o = A.origin(), p = A.places.filter(x => x.cat === cat).map(x => [A.dist(o.pt, [x.lat, x.lon]), x]).sort((a, b) => a[0] - b[0])[0]; if (!p) { toast("No mapped spot of this kind yet."); return; } A.focusPlace(p[1].id); }
  const recent = () => { try { return JSON.parse(localStorage.getItem("gj.recent") || "[]").filter(h => A.PAGES[h]); } catch (e) { return []; } };
  function remember(h) { if (["home"].includes(h)) return; const r = [h, ...recent().filter(x => x !== h)].slice(0, 6); try { localStorage.setItem("gj.recent", JSON.stringify(r)); } catch (e) {} }
  function drawRecent() { const r = recent(), m = $("#recentMod"); m.hidden = !r.length || (P.off || []).includes("recent"); $("#recentRow").innerHTML = r.map(h => `<a class="chipl" href="#${h}">${esc(h === "involved" ? "Community" : A.PAGES[h][1])}</a>`).join(""); }
  function drawPick() {
    $("#tdQuick").innerHTML = Object.entries(QA).map(([k, q]) => `<button type="button" data-k="${k}" aria-pressed="${quick().includes(k)}">${svg(q[2])}${q[0]}</button>`).join("");
    $$("#tdQuick button").forEach(b => b.addEventListener("click", () => { let q = [...quick()]; const k = b.dataset.k; if (q.includes(k)) { if (q.length === 1) { toast("Keep at least one"); return; } q = q.filter(x => x !== k); } else { if (q.length >= 8) { toast("8 is the most. Turn one off first."); return; } q.push(k); } P.quick = q; savePrefs(); b.setAttribute("aria-pressed", q.includes(k)); drawToday(); }));
    const off = P.off || []; $("#tdMods").innerHTML = Object.entries(MODS).map(([k, t]) => `<label class="strow"><span>${t}</span><input type="checkbox" class="tg" data-m="${k}"${off.includes(k) ? "" : " checked"}></label>`).join("");
    $$("#tdMods input").forEach(c => c.addEventListener("change", () => { P.off = (P.off || []).filter(x => x !== c.dataset.m); if (!c.checked) P.off.push(c.dataset.m); savePrefs(); drawToday(); }));
    $("#tdCampus").value = P.campus || "hw";
  }
  $("#tdEdit").addEventListener("click", () => { drawPick(); A.openSheet($("#todaySheet")); });
  $("#tdReset").addEventListener("click", () => { delete P.quick; delete P.off; savePrefs(); drawPick(); drawToday(); toast("Standard screen"); });
  $("#tdCampus").addEventListener("change", e => { P.campus = e.target.value; savePrefs(); setCampus(); });
  function setCampus() { if (!P.campus || P.campus === "hw") { A.setCampus("hw"); return; } A.setCampus(P.campus); const g = $("#campus"), v = P.campus === "eb" ? "med" : "pea"; if ([...g.options].some(o => o.value === v)) { g.value = v; g.dispatchEvent(new Event("change")); } }
  if (P.campus && P.campus !== "hw") setTimeout(setCampus, 0);
  /* ---- demonstration ---- */
  const TOUR = [["home", "Student home", "What a student sees first: next class, deadlines, shuttles and one-tap tools."], ["guide", "Which bin?", "Type an item and the app says which bin, by campus. This is the message the pilot would test."], ["tracker", "Confirming an activity", "Routines come back as questions. Only a yes is counted, and a saving is shown only against a comparison the student chose."], ["live", "Campus map", "Bins, water and drop-offs near you, from OpenStreetMap and the Office's list."], ["lab/projects/demo", "A study, step by step", "From question to results, with the audit data attached."], ["lab/analyze/demo", "Checked analysis", "Difference-in-differences on eight made-up halls, with the limits stated."], ["insights", "Campus performance", "University-reported figures only. Missing data is shown as missing."], ["lab/projects/demo/report", "A report anyone can rebuild", "Every number with its method, data fingerprint and Python code."]];
  function demoBar(cur) {
    if (!DEMO) return; const b = $("#demoBar"); b.hidden = false; const at = TOUR.findIndex(t => t[0] === cur), i = at < 0 ? demoBar.i || 0 : at; demoBar.i = i;
    b.innerHTML = `<div class="dbl"><b>Demonstration. All records are made up</b><span>${at < 0 ? "Press Start for a guided tour in 8 steps." : `${i + 1} of 8 · <strong>${TOUR[i][1]}.</strong> ${TOUR[i][2]}`}</span></div><div class="dbb">${at > 0 ? '<button type="button" data-p>Back</button>' : ""}<button type="button" class="pri" data-n>${at < 0 ? "Start" : i === 7 ? "Finish" : "Next"}</button><button type="button" data-x>Leave</button></div>`;
    const go = n => { location.hash = "#" + TOUR[n][0]; }; const p = b.querySelector("[data-p]"); if (p) p.addEventListener("click", () => go(i - 1));
    b.querySelector("[data-n]").addEventListener("click", () => at < 0 ? go(0) : i === 7 ? (location.hash = "#living") : go(i + 1)); b.querySelector("[data-x]").addEventListener("click", () => location.replace(location.pathname + "#living"));
    document.documentElement.style.setProperty("--demoh", b.offsetHeight + "px");
  }
  if (DEMO) { /* a made-up student, only in this tab's memory */
    const day = n => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(12, 0, 0, 0); return d.getTime(); }, S = GJ.state; S.building = "AMR I"; S.dept = "Krieger School of Arts and Sciences"; S.usual = { trip: "car", meal: "chicken" }; S.since = GJ.dayKey(new Date(day(1)));
    S.routines = [{ id: "commute", on: true, days: [0, 1, 2, 3, 4, 5, 6], round: true, label: "JHU shuttle to campus and back, 3.0 mi", entry: { k: "trip", mode: "shuttle", mi: 3, base: "car" } }];
    [[1, { k: "trip", mode: "walk", mi: 1.2, base: "same" }], [2, { k: "trip", mode: "shuttle", mi: 3, base: "car" }], [2, { k: "habit", h: "sort" }], [3, { k: "meal", p: "beans", base: "chicken" }], [4, { k: "trip", mode: "bike", mi: 2.5, base: "transit" }], [5, { k: "trip", mode: "car", mi: 4, base: "shuttle" }], [5, { k: "habit", h: "compost" }]].forEach(([n, e]) => GJ.add({ ...e, t: day(n), status: "confirmed", demo: true }));
    { const a = $("#myBuilding"), b = $("#myDept"); if (a) a.value = S.building; if (b) b.value = S.dept; }
    addEventListener("resize", () => document.documentElement.style.setProperty("--demoh", $("#demoBar").offsetHeight + "px"));
  }
  window.GJShell = {
    show(h, sub) { const full = sub ? h + "/" + sub : h; remember(h); drawSide(NEED[h] && sub ? (Object.values(WS).flatMap(w => w[1]).some(x => x[0] === full) ? full : h + "/" + sub.split("/")[0]) : h); demoBar(full); if (NEED[h]) openLab(h, sub); if (h === "home") drawToday(); },
    svg, I, nearest, version: "2.0", eraseLab() { try { indexedDB.deleteDatabase("greenjays-lab"); indexedDB.deleteDatabase("greenjays-pilot"); } catch (e) {} }
  };
  drawToday(); drawSide(A.current || "home"); { const [h, ...r] = (location.hash.slice(1) || "home").split("/"); if (A.VIEWS.includes(h) || h === "home") window.GJShell.show(h, r.join("/")); else demoBar("home"); }
})();
