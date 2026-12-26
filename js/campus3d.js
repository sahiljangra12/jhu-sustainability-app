/* Homewood in 3D. Real building outlines (OpenStreetMap), lit by the real position of the sun for the chosen minute.
   Heights are not in the open data, so they are estimated from the kind of building; the page says so.
   No library: a small WebGL renderer. window.GJ3D.mount(element, {compact}) → {destroy} */
(function () {
  const A = window.GJApp, { esc } = A, LAT0 = 39.3299, LON0 = -76.6205, KX = 111320 * Math.cos(LAT0 * Math.PI / 180), KY = 110950, R = Math.PI / 180;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("calm"), xy = (la, lo) => [(lo - LON0) * KX, (la - LAT0) * KY];
  const HT = { residence: 19, academic: 16, "student life": 11, other: 9, campus: 12 };
  /* sun: direction to the sun (east, north, up). Standard low-precision formulas, good to well under a degree */
  function sun(ms) {
    const d = ms / 864e5 + 2440587.5 - 2451545, g = (357.529 + .98560028 * d) * R, q = 280.459 + .98564736 * d, L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = 23.439 * R, ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L)), st = (280.46061837 + 360.98564736629 * d + LON0) * R, H = st - ra, la = LAT0 * R;
    return [-Math.cos(dec) * Math.sin(H), Math.sin(dec) * Math.cos(la) - Math.cos(dec) * Math.cos(H) * Math.sin(la), Math.sin(dec) * Math.sin(la) + Math.cos(dec) * Math.cos(H) * Math.cos(la)];
  }
  /* Baltimore's clock whatever clock the phone is on */
  const parts = ms => { const o = {}; new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", hour: "2-digit", minute: "2-digit" }).formatToParts(ms).forEach(p => { o[p.type] = +p.value; }); return o.hour * 60 + o.minute; };
  const clock = m => { m = (m + 1440) % 1440; const h = Math.floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
  const area = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
  function ears(p) { /* ear clipping, counter-clockwise ring → triangles */
    const v = p.map((_, i) => i), out = [], X = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let guard = 0;
    while (v.length > 3 && guard++ < 4000) { let cut = false;
      for (let i = 0; i < v.length; i++) { const ia = v[(i + v.length - 1) % v.length], ib = v[i], ic = v[(i + 1) % v.length], a = p[ia], b = p[ib], c = p[ic]; if (X(a, b, c) <= 1e-9) continue; if (v.some(k => k !== ia && k !== ib && k !== ic && X(a, b, p[k]) >= 0 && X(b, c, p[k]) >= 0 && X(c, a, p[k]) >= 0)) continue; out.push(ia, ib, ic); v.splice(i, 1); cut = true; break; }
      if (!cut) v.splice(0, 1); }
    if (v.length === 3) out.push(...v); return out;
  }
  function model() {
    const B = [], V = []; /* x y z  nx ny nz  u v  id */
    A.D.buildings.filter(b => b.campus === "Homewood" && b.poly && b.poly.length > 2).forEach(b => {
      let p = b.poly.map(q => xy(q[0], q[1])); if (p.length > 1 && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < .3) p.pop(); if (p.length < 3) return; if (area(p) < 0) p.reverse();
      const S = area(p), h = Math.max(5, (HT[b.type] || 12) * (S < 350 ? .55 : S > 5000 ? 1.12 : 1)), id = B.length + 1, c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]); B.push({ name: b.name, type: b.type, p, h, c, lat: b.lat, lon: b.lon });
      ears(p).forEach(i => V.push(p[i][0], p[i][1], h, 0, 0, 1, 0, 0, id));
      p.forEach((a, i) => { const q = p[(i + 1) % p.length], l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, n = [(q[1] - a[1]) / l, -(q[0] - a[0]) / l, 0]; [[a, 0, 0], [q, 0, l], [q, h, l], [a, 0, 0], [q, h, l], [a, h, 0]].forEach(([z, y, u]) => V.push(z[0], z[1], y, ...n, u, y, id)); });
    });
    return { B, V: new Float32Array(V) };
  }
  const VS = `attribute vec3 p;attribute vec3 n;attribute vec2 u;attribute float id;uniform mat4 m;uniform vec3 s;uniform float flat_;varying vec3 vn;varying vec2 vu;varying float vi;varying vec3 vp;void main(){vec3 q=p;if(flat_>.5){q=vec3(p.xy-s.xy/max(s.z,.09)*p.z,.12);}vn=n;vu=u;vi=id;vp=p;gl_Position=m*vec4(q,1.);}`;
  const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vn;varying vec2 vu;varying float vi;varying vec3 vp;uniform vec3 fs_;uniform float ff_,day,sel,cls,ground,lite;uniform vec3 sunc,sky,base;
   float h(vec2 a){return fract(sin(dot(a,vec2(12.9898,78.233)))*43758.5453);}
   void main(){ if(ff_>.5){gl_FragColor=vec4(0.,0.,0.,mix(.0,mix(.5,.26,lite),day));return;}
    if(ground>.5){float d=length(vp.xy)/620.;vec2 g=abs(fract(vp.xy/50.)-.5);float l=smoothstep(.49,.5,max(g.x,g.y))*.05;vec3 c=base*mix(.55+.45*day,.86+.14*day,lite)+l*(1.-lite)-l*lite;gl_FragColor=vec4(c,1.)*smoothstep(1.,.55,d);return;}
    float lam=max(dot(vn,fs_),0.);vec3 b=mix(vec3(.74,.76,.8),vec3(.95,.95,.94),lite);float top=step(.5,vn.z);
    vec3 c=b*(sky*(.42+.2*top)+sunc*lam*day);
    if(top<.5){vec2 w=vec2(vu.x/3.2,vu.y/3.6),f=fract(w);float win=step(.24,f.x)*step(f.x,.76)*step(.28,f.y)*step(f.y,.74);float on=step(.62,h(floor(w)+vi));c=mix(c,c*.72,win*(.35+.65*day));c+=win*on*(1.-day)*vec3(1.,.74,.38)*.85;}
    if(abs(vi-cls)<.5)c=mix(c,vec3(.22,.56,1.)*(.45+.6*lam*day+.35*top),.8);
    if(abs(vi-sel)<.5)c=mix(c,vec3(.24,.84,.56)*(.5+.55*lam*day+.4*top),.86);
    gl_FragColor=vec4(c,1.);}`;
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
  function camera(c, asp) {
    const f = 1 / Math.tan(17 * R), n = 20, z = 5200, P = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]), e = [c.x - Math.sin(c.a) * Math.cos(c.t) * c.d, c.y - Math.cos(c.a) * Math.cos(c.t) * c.d, Math.sin(c.t) * c.d];
    const F = [c.x - e[0], c.y - e[1], -e[2]], l = Math.hypot(...F), w = F.map(v => v / l), r = [w[1], -w[0], 0], rl = Math.hypot(...r), X = r.map(v => v / rl), U = [X[1] * w[2], -X[0] * w[2], X[0] * w[1] - X[1] * w[0]], dt = a => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
    return mul(P, new Float32Array([X[0], U[0], -w[0], 0, X[1], U[1], -w[1], 0, X[2], U[2], -w[2], 0, dt(X), dt(U), dt(w.map(v => -v)), 1]));
  }
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  function mount(el, o = {}) {
    el.classList.add("c3"); el.innerHTML = `<canvas class="c3cv" tabindex="0" role="application" aria-label="3D model of the Homewood campus. Drag or use the arrow keys to turn it, plus and minus to zoom, Tab for the controls."></canvas><div class="c3lab" aria-hidden="true"></div><div class="c3top"><div class="c3time"><b data-t></b><span data-s></span></div><div class="c3btn"><button type="button" data-z="1" aria-label="Zoom in"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg></button><button type="button" data-z="-1" aria-label="Zoom out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg></button><button type="button" data-full aria-pressed="false" aria-label="Full screen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg></button></div></div><div class="c3bot"><div class="c3card" hidden aria-live="polite"></div><label class="c3sl"><span class="vh">Time of day</span><input type="range" min="0" max="1439" step="5"><button type="button" class="c3now" data-now>Now</button></label></div>`;
    const cv = el.querySelector("canvas"), q = s => el.querySelector(s), gl = cv.getContext("webgl", { antialias: true, alpha: true, stencil: true, premultipliedAlpha: true }), lab = q(".c3lab"), card = q(".c3card"), rng = q("input");
    if (!gl) { el.innerHTML = '<p class="c3no">This device cannot draw the 3D view. The map and the building list show the same places.</p>'; return { destroy() {} }; }
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error("3D: " + gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    const U = {}; ["m", "s", "flat_", "fs_", "ff_", "day", "sel", "cls", "ground", "lite", "sunc", "sky", "base"].forEach(k => { U[k] = gl.getUniformLocation(pr, k); });
    const M = model(), G = 640, gv = [[-G, -G], [G, -G], [G, G], [-G, -G], [G, G], [-G, G]].flatMap(p => [...p, 0, 0, 0, 1, 0, 0, 0]), buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...gv, ...M.V]), gl.STATIC_DRAW);
    [["p", 3, 0], ["n", 3, 12], ["u", 2, 24], ["id", 1, 32]].forEach(([k, n, off]) => { const a = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, 36, off); });
    const NV = M.V.length / 9, HOME = { a: -.5, t: .62, d: o.compact ? 1230 : 1300, x: 30, y: -10 }, c = { ...HOME }; let to = { ...c }, sel = 0, raf = 0, dead = false, live = true, base = Date.now(), min = parts(base), seen = false, touched = false, mat = null, W = 1, H = 1, last = 0;
    const nextClass = (() => { try { const L = JSON.parse(localStorage.getItem("bjb-classes") || "[]"), day = new Date().getDay(), t = parts(Date.now()), m = s => { const [h, n] = String(s).split(":"); return +h * 60 + +n; }, x = L.filter(k => (k.days || []).includes(day) && m(k.end) > t).sort((a, b) => m(a.start) - m(b.start))[0]; return x ? { c: x, i: M.B.findIndex(b => b.name === x.bldg) + 1 } : { i: 0 }; } catch (e) { return { i: 0 }; } })();
    if (nextClass.i) { const b = M.B[nextClass.i - 1]; to.x = c.x = b.c[0] * .5; to.y = c.y = b.c[1] * .5; }
    const when = () => base + (min - parts(base)) * 6e4;
    const flat = v => { gl.uniform1f(U.flat_, v); gl.uniform1f(U.ff_, v); };
    function draw() {
      const lite = document.documentElement.classList.contains("light") ? 1 : 0, dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } W = w; H = h;
      const s = sun(when()), day = sm(-.07, .16, s[2]), warm = 1 - sm(.05, .5, s[2]), sd = day > .02 ? s : [.35, -.45, .82]; mat = camera({ ...c, d: c.d * Math.max(1, .95 / Math.min(1.4, w / h)) }, w / h);
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.uniformMatrix4fv(U.m, false, mat); gl.uniform3fv(U.s, sd); gl.uniform3fv(U.fs_, sd); gl.uniform1f(U.day, day); gl.uniform1f(U.lite, lite); gl.uniform1f(U.sel, sel || -9); gl.uniform1f(U.cls, nextClass.i || -9);
      gl.uniform3fv(U.sunc, mix([1.02, .98, .92], [1.2, .72, .42], warm)); gl.uniform3fv(U.sky, mix(lite ? [.98, 1.02, 1.16] : [.24, .29, .42], lite ? [1.05, 1.08, 1.14] : [.6, .66, .76], day)); gl.uniform3fv(U.base, lite ? [.86, .88, .9] : [.13, .14, .16]);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); flat(0); gl.uniform1f(U.ground, 1); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (day > .02) { gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.uniform1f(U.ground, 0); flat(1); gl.drawArrays(gl.TRIANGLES, 6, NV); gl.disable(gl.STENCIL_TEST); }
      gl.uniform1f(U.ground, 0); flat(0); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.drawArrays(gl.TRIANGLES, 6, NV); labels(); seen = true;
    }
    const proj = (x, y, z) => { const m = mat, k = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / k * W / 2 + W / 2, H / 2 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / k * H / 2, k]; };
    function labels() { const L = []; const add = (i, t, k) => { const b = M.B[i - 1], p = proj(b.c[0], b.c[1], b.h); L.push(`<span class="${k}" style="transform:translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)"><i>${esc(t)}</i></span>`); }; if (nextClass.i && nextClass.i !== sel) add(nextClass.i, `Next: ${nextClass.c.name}`, "k"); if (sel) add(sel, M.B[sel - 1].name, "s"); if (!sel && !nextClass.i) { const g = M.B.findIndex(b => b.name === "Gilman Hall") + 1; if (g) add(g, "Gilman Hall", ""); } lab.innerHTML = L.join(""); }
    function texts() { const s = sun(when()), al = Math.asin(s[2]) / R; q("[data-t]").textContent = (live ? "Now, " : "") + clock(min); q("[data-s]").textContent = al > 6 ? "Shadows as the sun casts them" : al > -6 ? (min < 720 ? "Sunrise" : "Sunset") : "Night"; rng.value = min; rng.style.setProperty("--p", min / 14.39 + "%"); rng.setAttribute("aria-valuetext", clock(min)); q("[data-now]").hidden = live; }
    function loop(t) { raf = 0; if (dead) return; let more = false; const k = calm() ? 1 : 1 - Math.pow(.0009, Math.min(50, t - (last || t - 16)) / 1000); last = t; for (const v of ["a", "t", "d", "x", "y"]) { const e = to[v] - c[v]; if (Math.abs(e) > (v === "a" || v === "t" ? .0006 : .4)) { c[v] += e * k; more = true; } else c[v] = to[v]; } draw(); if (more) go(); else last = 0; }
    const go = () => { if (!raf && !dead) raf = requestAnimationFrame(loop); };
    const lim = () => { to.t = Math.min(1.45, Math.max(.22, to.t)); to.d = Math.min(2300, Math.max(330, to.d)); to.x = Math.min(420, Math.max(-420, to.x)); to.y = Math.min(480, Math.max(-480, to.y)); go(); };
    function pick(px, py) { let best = 0, bd = 1e9; M.B.forEach((b, i) => { for (const z of [b.h, b.h / 2, 0]) { const P = b.p.map(a => proj(a[0], a[1], z)); let ins = false; for (let a = 0, e = P.length - 1; a < P.length; e = a++) if ((P[a][1] > py) !== (P[e][1] > py) && px < (P[e][0] - P[a][0]) * (py - P[a][1]) / (P[e][1] - P[a][1]) + P[a][0]) ins = !ins; if (ins) { const k = proj(b.c[0], b.c[1], z)[2]; if (k < bd) { bd = k; best = i + 1; } break; } } }); return best; }
    function select(i) { sel = i; const b = M.B[i - 1]; card.hidden = !b; el.classList.toggle("picked", !!b); if (b) { to.x = b.c[0]; to.y = b.c[1]; to.d = Math.min(to.d, 820); lim(); card.innerHTML = `<div><b>${esc(b.name)}</b><span>${esc(b.type[0].toUpperCase() + b.type.slice(1))}${i === nextClass.i ? `. ${esc(nextClass.c.name)} is here at ${clock(+nextClass.c.start.split(":")[0] * 60 + +nextClass.c.start.split(":")[1])}` : ""}</span></div><a href="https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lon}&travelmode=walking" target="_blank" rel="noopener">Directions</a><button type="button" data-prof>Details</button><button type="button" class="c3x" aria-label="Clear selection"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>`; card.querySelector("[data-prof]").addEventListener("click", () => { full(false); A.openBuilding(b.name); }); card.querySelector(".c3x").addEventListener("click", () => { select(0); cv.focus({ preventScroll: true }); }); } go(); }
    /* touch: one finger turns, two fingers pinch. Up and down still scrolls the page until the view is full screen */
    const pts = new Map(); let moved = 0, pd = 0;
    cv.addEventListener("pointerdown", e => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; touched = true; el.classList.add("used"); if (pts.size === 2) pd = gap(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    const gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    cv.addEventListener("pointermove", e => { const p = pts.get(e.pointerId); if (!p) { if (e.pointerType === "mouse" && mat) { const r = cv.getBoundingClientRect(); cv.style.cursor = pick(e.clientX - r.left, e.clientY - r.top) ? "pointer" : "grab"; } return; } const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const g = gap(); if (pd) to.d *= pd / g; pd = g; } else if (e.shiftKey || e.buttons === 2) { const f = c.d / 900; to.x -= (Math.cos(c.a) * dx - Math.sin(c.a) * -dy) * f; to.y -= (-Math.sin(c.a) * dx - Math.cos(c.a) * dy) * f; } else { to.a += dx * .0065; if (e.pointerType === "mouse" || el.classList.contains("full")) to.t += dy * .005; } lim(); });
    const up = e => { const had = pts.delete(e.pointerId); if (had && e.type === "pointerup" && moved < 7) { const r = cv.getBoundingClientRect(); select(pick(e.clientX - r.left, e.clientY - r.top)); } }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("contextmenu", e => e.preventDefault());
    cv.addEventListener("wheel", e => { if (!el.classList.contains("full") && !e.ctrlKey) return; e.preventDefault(); to.d *= Math.exp(e.deltaY * (e.ctrlKey ? .01 : .0014)); lim(); }, { passive: false }); cv.addEventListener("dblclick", e => { to.d *= .6; lim(); });
    cv.addEventListener("keydown", e => { const k = { ArrowLeft: () => to.a -= .2, ArrowRight: () => to.a += .2, ArrowUp: () => to.t += .12, ArrowDown: () => to.t -= .12, "+": () => to.d *= .8, "=": () => to.d *= .8, "-": () => to.d *= 1.25, "0": () => { to = { ...HOME }; select(0); }, Escape: () => { if (sel) select(0); else full(false); } }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); k(); lim(); } });
    el.querySelectorAll("[data-z]").forEach(b => b.addEventListener("click", () => { to.d *= b.dataset.z > 0 ? .68 : 1.45; lim(); }));
    rng.addEventListener("input", () => { live = false; min = +rng.value; texts(); go(); }); q("[data-now]").addEventListener("click", () => { live = true; base = Date.now(); min = parts(base); texts(); go(); rng.focus(); });
    const fb = q("[data-full]"); function full(on) { if (el.classList.contains("full") === on) return; if (on) for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) n.style.animation = "none"; /* a finished entrance animation would hold the view inside its card, and play again on the way out */ el.classList.toggle("full", on); document.documentElement.classList.toggle("c3open", on); fb.setAttribute("aria-pressed", on); fb.setAttribute("aria-label", on ? "Close full screen" : "Full screen"); requestAnimationFrame(go); if (!on) fb.focus({ preventScroll: true }); }
    fb.addEventListener("click", () => full(!el.classList.contains("full"))); const key = e => { if (e.key === "Escape") full(false); }, hash = () => full(false); addEventListener("keydown", key); addEventListener("hashchange", hash);
    const ro = new ResizeObserver(go); ro.observe(cv); const mo = new MutationObserver(go); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); const tick = setInterval(() => { if (live && document.visibilityState === "visible") { base = Date.now(); min = parts(base); texts(); go(); } }, 6e4);
    /* one slow quarter turn the first time it is seen, so people notice it can be turned */
    const io = new IntersectionObserver(x => { if (x[0].isIntersecting && !touched) { io.disconnect(); if (!calm()) { c.a = HOME.a - .9; c.d = to.d * 1.25; } go(); } }, { threshold: .35 }); io.observe(cv);
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); destroy(); el.innerHTML = '<p class="c3no">The 3D view stopped. Open this page again to restart it.</p>'; });
    function destroy() { dead = true; cancelAnimationFrame(raf); clearInterval(tick); ro.disconnect(); mo.disconnect(); io.disconnect(); full(false); removeEventListener("keydown", key); removeEventListener("hashchange", hash); }
    texts(); go(); return { destroy, select: n => select(M.B.findIndex(b => b.name === n) + 1), get buildings() { return M.B.length; }, get drawn() { return seen; }, state: () => ({ ...to, sel, min, live }), at: n => { const b = M.B.find(x => x.name === n); return b && mat && proj(b.c[0], b.c[1], b.h); } };
  }
  window.GJ3D = { mount, sun };
})();
