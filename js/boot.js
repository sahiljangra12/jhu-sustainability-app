/* Runs before anything else: theme, display settings and the reviewer demonstration's separate storage.
   In demonstration mode the page gets its own in-memory storage and cannot write to the network,
   so synthetic records can never mix with a person's real data or reach a database. */
(function (d, w) {
  let demo = false; try { demo = /[?&]demo=1\b/.test(w.location.search); } catch (e) {}
  w.GJ_DEMO = false;
  if (demo) {
    const make = () => { const m = new Map(); const base = { getItem: k => m.has(String(k)) ? m.get(String(k)) : null, setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null }; return new Proxy(base, { get: (t, p) => p === "length" ? m.size : p in t ? t[p] : typeof p === "string" ? t.getItem(p) ?? undefined : undefined, ownKeys: () => [...m.keys()], getOwnPropertyDescriptor: (t, p) => m.has(p) ? { enumerable: true, configurable: true, value: m.get(p) } : undefined }); };
    try { const L = make(), S = make(); Object.defineProperty(w, "localStorage", { configurable: true, get: () => L }); Object.defineProperty(w, "sessionStorage", { configurable: true, get: () => S }); w.GJ_DEMO = w.localStorage === L && w.sessionStorage === S; } catch (e) { w.GJ_DEMO = false; }
    if (!w.GJ_DEMO) { w.location.replace("index.html"); return; }     /* never run the demonstration on real storage */
    const real = w.fetch.bind(w); w.fetch = (u, o) => /^(GET|HEAD)$/i.test((o && o.method) || (u && u.method) || "GET") ? real(u, o) : Promise.reject(new Error("The demonstration does not send anything."));
    d.classList.add("demo"); w.sessionStorage.setItem("gj.l", "1");
  }
  let P = {}; try { P = JSON.parse(w.localStorage.getItem("greenjay.prefs") || "{}") || {}; } catch (e) {}
  const mq = q => w.matchMedia(q).matches;
  w.GJTheme = v => { const t = v || "auto", light = t === "light" || t === "auto" && mq("(prefers-color-scheme: light)"); d.classList.toggle("light", light); const m = document.querySelector("meta[name=theme-color]"); if (m) m.content = light ? "#F4F7F2" : "#081713"; d.style.colorScheme = light ? "light" : "dark"; };
  d.classList.add("app", "spatial"); w.GJTheme(P.theme);
  w.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => { let p = {}; try { p = JSON.parse(w.localStorage.getItem("greenjay.prefs") || "{}"); } catch (e) {} w.GJTheme(p.theme); });
  if (P.calm) d.classList.add("calm"); if (P.text) d.classList.add("big"); if (P.hc || P.hc == null && mq("(prefers-contrast: more)")) d.classList.add("hc");
  if (P.solid === true || P.solid == null && mq("(prefers-reduced-transparency: reduce)")) d.classList.add("solid");
  if (P.game === false) d.classList.add("nogame"); if (P.side === false) d.classList.add("sidemin");
  if (mq("(min-width:761px)")) d.classList.add("wide");
  /* loads a script or style once; a failed load can be tried again */
  const got = {}; w.GJLoad = src => got[src] = got[src] || new Promise((ok, no) => { const css = /\.css(\?|$)/.test(src), e = document.createElement(css ? "link" : "script"); if (css) { e.rel = "stylesheet"; e.href = src; } else { e.src = src; e.async = false; } e.onload = ok; e.onerror = () => { delete got[src]; e.remove(); no(new Error("Could not load " + src)); }; document.head.append(e); });
  w.GJLeaflet = () => w.L ? Promise.resolve() : Promise.all([w.GJLoad("vendor/leaflet/leaflet.css"), w.GJLoad("vendor/leaflet/leaflet.js")]);
})(document.documentElement, window);
