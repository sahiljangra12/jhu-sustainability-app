"""Offline use, and updating from the version students have today (v47) without losing anything.
Usage: python tests/offline.py [chromium|firefox|webkit]"""
import functools, http.server, json, subprocess, sys, threading, time
from support import MS, ROOT, Quiet, Tally, launch
from playwright.sync_api import sync_playwright
ENGINE = sys.argv[1] if len(sys.argv) > 1 else "chromium"; T = Tally("offline " + ENGINE); BASELINE = "9999ed548860f201d6e6eb4d0bb2c074b8cb523d"; OLD = ROOT / "tests" / "out" / "v47"
state = {"root": ROOT, "up": True, "slow": 0}
class H(Quiet):
    def do_GET(self):
        if not state["up"]: self.connection.close(); return
        time.sleep(state["slow"]); del self.headers["If-Modified-Since"]; super().do_GET()
    def translate_path(self, p): q = p.split("?")[0].split("#")[0]; return str(state["root"] / (q[len("/jhu-sustainability-app/"):] or "index.html")) if q.startswith("/jhu-sustainability-app/") else "/nonexistent"
    def end_headers(self): self.send_header("Cache-Control", "no-cache"); super().end_headers()
    def log_error(self, *a): pass
s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); s.handle_error = lambda *a: None; threading.Thread(target=s.serve_forever, daemon=True).start(); BASE = f"http://localhost:{s.server_address[1]}/jhu-sustainability-app/"
def ctx(b): c = b.new_context(viewport={"width": 390, "height": 844}, timezone_id="America/New_York"); c.add_init_script("sessionStorage.setItem('gj.l','1')"); c.set_default_timeout(9000); return c
KEYS = "caches.keys().then(k=>k.filter(x=>x.startsWith('greenjays')))"
with sync_playwright() as p:
    b = launch(p, ENGINE); c = ctx(b); pg = c.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)[:200])); pg.goto(BASE)
    if not pg.evaluate("'serviceWorker' in navigator"): print("NOT TESTED: this browser build has no service worker"); sys.exit(0)
    pg.evaluate("navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>1)"); pg.wait_for_timeout(2500); n = pg.evaluate("caches.open('greenjays-v54').then(c=>c.keys()).then(k=>k.length)"); T("app saved for offline", n > 30, n)
    pg.reload(); pg.wait_for_timeout(800); state["up"] = False
    for h, sel in (("home", "#adq>*"), ("classes", "#cxPage"), ("safety", "#cxPage [data-sos]"), ("tracker", "#quick button"), ("lab", "#labRoot .g"), ("ask", "#kQ"), ("methods", "#methodsRoot table"), ("guide", "#sortQ,#v-guide input"), ("review/tour", ".tour"), ("pilot/audits/new", "#auForm"), ("pilot/results", "#pilotRoot svg"), ("station/SIM-A1/hw-res", "#skF"), ("lab/learn", "#labRoot .acts a")): pg.goto(BASE + "#" + h); pg.reload(); pg.wait_for_timeout(1000); T("offline: " + h, pg.locator(sel).count() > 0)
    pg.evaluate("(()=>{const s=JSON.parse(localStorage['greenjay.v1']);s.building='AMR I';localStorage['greenjay.v1']=JSON.stringify(s)})()"); pg.goto(BASE + "#tracker"); pg.reload(); pg.wait_for_timeout(900); pg.locator("#quick [data-n=Walked]").first.click(); pg.wait_for_timeout(300); T("offline: entry saved", pg.evaluate("(JSON.parse(localStorage['greenjay.v1']||'{}').entries||[]).length") == 1, pg.evaluate("[localStorage['greenjay.v1'],document.querySelector('#toast').innerText,document.querySelector('#v-tracker').className]")); state["up"] = True; T("no script errors offline", not er, er); c.close()
    c = ctx(b); pg = c.new_page(); pg.goto(BASE); pg.evaluate("navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>1)"); pg.wait_for_timeout(2500); pg.reload(); pg.wait_for_timeout(500); state["slow"] = 9; t = time.time(); pg.goto(BASE + "?x=1", wait_until="commit"); took = time.time() - t; state["slow"] = 0; T("slow network falls back to the saved copy", took < 8, took); c.close()
    if not OLD.exists():
        r = subprocess.run(f"mkdir -p '{OLD}' && git -C '{ROOT}' archive {BASELINE} | tar -x -C '{OLD}'", shell=True, capture_output=True)
        if r.returncode or not (OLD / "index.html").exists(): subprocess.run(["rm", "-rf", str(OLD)]); print("NOT TESTED: update from v47 (needs the full git history)")
    if OLD.exists():
        state["root"] = OLD; c = ctx(b); pg = c.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)[:200])); pg.goto(BASE); pg.evaluate("navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>1)"); pg.wait_for_timeout(2500); T("old version installed", pg.evaluate(KEYS) == ["greenjays-v47"], pg.evaluate(KEYS))
        own = {"greenjay.v1": json.dumps({"entries": [{"k": "trip", "mode": "walk", "mi": 2, "kg": .8, "t": MS, "lid": "a"}], "device": "11111111-1111-4111-8111-111111111111", "building": "AMR I", "dept": "", "routines": []}), "bjb-classes": json.dumps([{"id": 1, "name": "Data Mining", "days": [1, 3], "start": "13:30", "end": "14:45", "bldg": "Hodson Hall", "room": "110", "mode": "person"}]), "bjb-favs": json.dumps(["Student Health and Well-Being"])}
        pg.evaluate("o=>Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v))", own); pg.reload(); pg.wait_for_timeout(700); keep = pg.evaluate("[localStorage['bjb-classes'],localStorage['bjb-favs']]")
        state["root"] = ROOT; pg.goto(BASE); pg.wait_for_timeout(500); pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1)"); pg.wait_for_timeout(3500); pg.goto(BASE + "#classes"); pg.reload(); pg.wait_for_timeout(1500)
        T("new version took over, old files cleared", pg.evaluate(KEYS) == ["greenjays-v54"], pg.evaluate(KEYS)); T("new app running", pg.evaluate("!!window.GJShell")); T("class timetable still there", pg.locator("#cxPage").get_by_text("Data Mining").count() > 0); T("student data unchanged byte for byte", pg.evaluate("[localStorage['bjb-classes'],localStorage['bjb-favs']]") == keep); T("entries upgraded with a backup", pg.evaluate("JSON.parse(localStorage['greenjay.v1']).v===2&&!!localStorage['greenjay.v1.bak']")); T("no script errors while updating", not er, er); 
        state["root"] = OLD; pg.evaluate("GJ.rollback()"); pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1)"); pg.wait_for_timeout(3500); pg.goto(BASE + "#classes"); pg.reload(); pg.wait_for_timeout(1500); T("going back to v47 works", pg.evaluate(KEYS) == ["greenjays-v47"] and pg.locator("#cxPage").get_by_text("Data Mining").count() > 0, pg.evaluate(KEYS)); T("entries readable by v47", pg.evaluate("JSON.parse(localStorage['greenjay.v1']).entries.length") == 1); c.close()
    b.close()
T.done()
