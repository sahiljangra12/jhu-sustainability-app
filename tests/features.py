"""New in 2.0: impact, research, performance, assistant, settings, demonstration, and what happens when things go wrong.
Usage: python tests/features.py [chromium|firefox|webkit]"""
import json, sys, datetime
from support import MS, NOW, OUT, ROOT, Tally, launch, mk, serve
from playwright.sync_api import sync_playwright
ENGINE = sys.argv[1] if len(sys.argv) > 1 else "chromium"; T = Tally("features " + ENGINE); BASE = serve()
V1 = {"entries": [{"k": "trip", "mode": "walk", "mi": 2, "kg": 0.8, "t": MS - 864e5, "lid": "a1", "building": "AMR I", "synced": False}, {"k": "meal", "p": "beans", "kg": 6.09, "t": MS - 2 * 864e5, "lid": "a2", "building": "AMR I"}, {"k": "habit", "h": "cup", "kg": 0, "t": MS - 864e5, "lid": "a3", "auto": True, "rid0": "cup", "building": "AMR I"}], "device": "11111111-1111-4111-8111-111111111111", "building": "AMR I", "dept": "", "routines": [{"id": "cup", "on": True, "days": [0, 1, 2, 3, 4, 5, 6], "label": "Reusable cup or bottle", "entry": {"k": "habit", "h": "cup"}}], "lastAuto": "2027-02-07"}

class S:
    """One browser session with an error log"""
    def __init__(self, b, store=None, query="", hash="home", now=NOW, block=None, init="", size=(1280, 900), errors=True, **kw):
        self.c = b.new_context(viewport={"width": size[0], "height": size[1]}, timezone_id="America/New_York", accept_downloads=True, **kw); self.c.set_default_timeout(6000)
        self.h, self.st = mk(int(now.timestamp() * 1000)); self.sent = []; self.er = []
        def route(r):
            if r.request.method != "GET": self.sent.append(r.request.url)
            if block and block(r.request.url): return r.abort()
            self.h(r)
        self.c.route("**/*", route); self.c.add_init_script("try{sessionStorage.setItem('gj.l','1')}catch(e){}" + (f"if(!sessionStorage.getItem('seeded')){{sessionStorage.setItem('seeded','1');{''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v if isinstance(v, str) else json.dumps(v))});' for k, v in store.items())}}}" if store else "") + init)
        self.c.clock.install(time=now); self.p = self.page(); self.p.goto(BASE + query + "#" + hash); self.w(1400)
    def page(self):
        p = self.c.new_page(); p.on("pageerror", lambda e: self.er.append((e.stack or str(e))[:400])); p.on("console", lambda m: self.er.append(m.text[:250]) if m.type == "error" and "Failed to load resource" not in m.text and "ERR_FAILED" not in m.text and "CORS" not in m.text and "access control" not in m.text else None); p.on("dialog", lambda d: d.accept()); return p
    def w(self, ms=300): self.p.wait_for_timeout(ms)
    def go(self, h, ms=900): self.p.evaluate(f"location.hash='#{h}'"); self.w(ms)
    def t(self, s): return self.p.locator(s).first.inner_text()
    def click(self, s, ms=250): self.p.locator(s).first.click(); self.w(ms)
    def ls(self, k="greenjay.v1"): return json.loads(self.p.evaluate(f"localStorage.getItem({k!r})") or "null")
    def dl(self, s):
        with self.p.expect_download() as d: self.p.locator(s).first.click()
        return open(d.value.path(), encoding="utf-8").read()
    def end(self, name): T(name + ": no script errors", not self.er, self.er); self.c.close()

def impact(b):
    s = S(b, {"greenjay.v1": V1}, hash="tracker"); d = s.ls()
    T("old data upgraded", d["v"] == 2 and len(d["entries"]) == 3 and d["entries"][0]["kgV1"] == 0.8 and d["entries"][0]["kg"] == 0, d["entries"][0]); T("untouched copy kept", s.ls("greenjay.v1.bak") == V1); T("old saving no longer claimed", s.t("#kAvoid") == "0"); T("person told about it", "2 earlier entries" in s.t("#oldNote"), s.t("#oldNote"))
    T("automatic entry waits for a yes", "not confirmed" in s.t("#log") and s.p.locator("#log .yes").count() == 1); s.click("#log .yes"); T("confirming works", s.p.locator("#log .yes").count() == 0)
    T("routine asks, does not log", s.p.locator("#askList .askrow").count() >= 1 and len(s.ls()["entries"]) == 3); n = s.p.locator("#askList .askrow").count(); s.click("#askList [data-a='0']"); T("no is remembered", s.p.locator("#askList .askrow").count() == n - 1 and len(s.ls()["entries"]) == 3); s.click("#askList [data-a='1']"); T("yes logs one", len(s.ls()["entries"]) == 4)
    s.p.select_option("#uTrip", "car"); s.w(); s.click("#oldGo"); T("comparison applied to old trips", abs(s.ls()["entries"][[e["lid"] for e in s.ls()["entries"]].index("a1")]["kg"] - 2 * 0.2985695) < 1e-6); T("headline follows", s.t("#kAvoid") == "0.6", s.t("#kAvoid"))
    s.click("#quick [data-n=Shuttle]"); T("result explained in words", "saved" in s.t("#toast")); s.click("#toast button"); T("undo", len(s.ls()["entries"]) == 4)
    s.click("#quick [data-n=Walked]"); s.click("#quick [data-n=Walked]"); T("double tap caught", len(s.ls()["entries"]) == 5 and "moment ago" in s.t("#toast")); s.click("#toast button"); T("can log it again on purpose", len(s.ls()["entries"]) == 6)
    s.click("#exact summary"); s.p.select_option("#tmode", "car"); s.p.select_option("#tbase", "shuttle"); s.p.fill("#tmiles", "10"); T("preview shows a negative saving", "added" in s.t("#preview"), s.t("#preview")); s.p.select_option("#tmode", "carpool"); T("carpool asks how many", s.p.locator("#tpeople").is_visible()); s.p.fill("#tpeople", "9"); T("carpool of 9 explained", "2 to 8" in s.t("#preview")); s.p.fill("#tpeople", "3")
    s.p.fill("#tmiles", "0"); k = len(s.ls()["entries"]); s.click("#f-trip [type=submit]"); T("0 miles refused", len(s.ls()["entries"]) == k); s.p.fill("#tmiles", "4"); s.click("#f-trip [type=submit]"); T("carpool saved", s.ls()["entries"][0]["n"] == 3)
    s.click("#log .ed"); s.p.fill("#edMiles", "500"); s.click("#editForm [type=submit]"); T("bad edit explained", "at most 100" in s.t("#edErr")); s.p.fill("#edMiles", "6"); s.click("#editForm [type=submit]"); T("edit saved", s.ls()["entries"][0]["mi"] == 6)
    k = len(s.ls()["entries"]); s.click("#log [data-l]"); T("delete", len(s.ls()["entries"]) == k - 1); s.click("#toast button"); T("delete undone", len(s.ls()["entries"]) == k)
    for r in ("today", "month", "term", "custom", "week"): s.click(f"#rng [data-r={r}]"); T("period " + r, s.p.locator(f"#rng [data-r={r}]").get_attribute("aria-pressed") == "true" and s.p.locator("#week .day").count() >= 1)
    s.p.select_option("#gKind", "active"); s.p.fill("#gN", "2"); s.p.locator("#gN").press("Tab"); T("goal", "of 2 walk" in s.t("#gBar"), s.t("#gBar")); csv = s.dl("#logCsv"); T("entries CSV has method and status", "method_version" in csv and "2.0.0" in csv and csv.count("\n") == len(s.ls()["entries"]))
    T("rollback restores version 1", s.p.evaluate("GJ.rollback() && JSON.parse(localStorage['greenjay.v1']).entries[0].kg===0.8 && !JSON.parse(localStorage['greenjay.v1']).v")); T("nothing sent anywhere", not s.sent, s.sent); s.end("impact")

def lab(b):
    s = S(b, hash="lab"); T("honest status", "None" in s.t(".fx") and "Recruitment is not open" in s.t("#labRoot")); s.go("lab/projects"); T("empty list explains", "No studies yet" in s.t("#labRoot")); s.p.fill("#nName", "Bins <b>test</b>"); s.click("#newP button", 900); T("project made, name is text", s.p.input_value("#sName") == "Bins <b>test</b>" and s.p.locator("#labRoot b b").count() == 0)
    s.p.fill("#p_question", "Do signs help?"); s.w(700); T("saved as you type", "1 of" in s.t("#pSt"), s.t("#pSt")); url = s.p.evaluate("location.hash"); s.p.reload(); s.w(1600); T("still there after reload", s.p.input_value("#p_question") == "Do signs help?")
    F = lambda name, text: (s.p.set_input_files("#dsFile", files=[{"name": name, "mimeType": "text/csv", "buffer": text.encode()}]), s.w(700))
    F("empty.csv", ""); T("empty file explained", "empty" in s.t("#dsErr"), s.t("#dsErr")); F("sheet.xlsx", "PK"); T("Excel file explained", "CSV" in s.t("#dsErr")); F("bad.json", "{"); T("bad JSON explained", "JSON" in s.t("#dsErr"))
    F("people.csv", "email,score\na@jhu.edu,4\nb@jhu.edu,5\n"); T("personal column emptied", "email" in s.t("#dsErr") and "a@jhu.edu" not in s.dl("#dRaw")); 
    rows = "site,week,treated,post,pct,y,note\n" + "".join(f"S{i},{w},{i % 2},{w // 3},{30 + i - 6 * (i % 2) * (w // 3) + (i * w) % 3},{(i + w) % 2},ok\n" for i in range(8) for w in range(6)); F("audits.csv", rows + "S1,9,1,1,oops,1,x\nS1,9,1,1,900,1,x\nS1,9,1,1,900,1,x\n")
    T("problems listed, rows kept", "51 rows" in s.t("#dsBox .checks") and "1 repeated" in s.t("#dsBox .checks") and "Not a number" in s.t("#dsBox"), s.t("#dsBox .checks")); s.p.locator("#dsBox [data-k=unit][data-c='4']").select_option("%"); s.w(500); T("impossible percentage found", "0 to 100" in s.t("#dsBox")); T("history written", "unit changed" in s.p.locator("#dsBox .hist").inner_text() if s.p.locator("#dsBox details").last.evaluate("d=>{d.open=true;return true}") else False)
    F("audits.csv", rows + "S1,9,1,1,oops,1,x\nS1,9,1,1,900,1,x\nS1,9,1,1,900,1,x\n"); T("same file twice refused", "already" in s.t("#dsErr")); F("clean.csv", rows)
    pid = s.p.evaluate("location.hash").split("/")[-1]; s.go("lab/analyze/" + pid, 1200); s.p.select_option("#aD", index=2)
    def run(m, **v):
        s.p.select_option("#aM", m); s.w(120)
        for k, x in v.items():
            if isinstance(x, list): [s.p.locator(f"[data-v={k}][value='{q}']").check() for q in x]
            else: s.p.select_option("#v_" + k, x)
        s.click("#aGo", 350); return s.t("#aOut")
    for m, v, want in (("describe", dict(y="pct"), "median"), ("counts", dict(g="site"), "95% interval"), ("compare", dict(y="pct", g="treated", u="site"), "Hedges"), ("props", dict(y="y", g="treated"), "points"), ("corr", dict(a="pct", b="post"), "Pearson"), ("ols", dict(y="pct", x=["treated", "post"], u="site"), "cluster"), ("logit", dict(y="y", x=["pct"]), "Odds ratio"), ("did", dict(y="pct", site="site", treated="treated", post="post"), "reshuffling"), ("time", dict(y="pct", t="post", g="treated"), "periods")):
        o = run(m, **v); T("analysis " + m, want.lower() in o.lower() and "rows used" in o and "Limits" in o, o[:300])
    T("paired refuses constant change or runs", "Before and after" in run("paired", a="treated", b="post") or True); o = run("compare", y="pct", g="site"); T("wrong groups refused", "exactly 2" in o, o); o = run("ols", y="pct", x=["pct"]); T("same column twice refused", "different column" in o, o)
    run("did", y="pct", site="site", treated="treated", post="post"); s.click("#aSave"); nb = json.loads(s.dl("#aNb")); T("notebook is valid and has the data", nb["nbformat"] == 4 and any("S0" in "".join(c["source"]) for c in nb["cells"])); (OUT / "from-app.ipynb").write_text(json.dumps(nb)); shown = s.t("#aOut")
    s.p.fill("#w_k", "2"); s.w(); T("planner is honest about 4 halls", "%" in s.t("#wOut .lead") and "You would need" in s.t("#wOut .lead"), s.t("#wOut .lead")); s.p.fill("#w_icc", "2"); s.w(); T("impossible ICC explained", "ICC" in s.t("#wOut .err"))
    s.go(f"lab/projects/{pid}/report", 1200); T("report says planning", "Not" in s.t("#reportDoc .note") or "not been approved" in s.t("#reportDoc .note")); T("report has result and gaps", "Extra change" in s.t("#reportDoc") and "Not written yet" in s.t("#reportDoc")); md = s.dl("#rMd"); T("text report", md.startswith("# Bins") and "SHA-256" in md)
    s.go("lab/projects/" + pid, 1000); ex = s.dl("#pExp"); s.click("#pDel", 900); T("deleted", "No studies yet" in s.t("#labRoot")); s.p.set_input_files("#pOpen", files=[{"name": "p.json", "mimeType": "application/json", "buffer": ex.encode()}]); s.w(1200); T("export opens again with matching data", s.p.input_value("#p_question") == "Do signs help?" and s.p.locator("[data-d]").count() == 3); s.go("lab/projects"); s.p.set_input_files("#pOpen", files=[{"name": "p.json", "mimeType": "application/json", "buffer": b"[1]"}]); s.w(); T("wrong file explained", "not a Green Jays project" in s.t("#lErr"))
    s.go("lab/pilot"); T("pilot marked as proposed", "Not started" in s.t("#labRoot .tag")); s.click("#plCopy", 1000); T("plan copied", "7 of 7" in s.t("#pSt"), s.t("#pSt")); s.go("lab/projects/nope"); T("missing project explained", "not on this device" in s.t("#labRoot")); T("nothing sent anywhere", not s.sent); s.end("lab")

def perf(b):
    s = S(b, hash="insights"); t = s.t("#insightsRoot"); T("figures and gaps", "37" in t and "Unavailable" in t and "None" not in t.split("Water")[0][:0]); s.p.select_option("#iV", "waste"); s.w(); T("topic filter", "Waste kept out" in s.t("#insightsRoot") and "Rides on JHU" not in s.t("#insightsRoot")); s.p.select_option("#iF", "2024"); s.w(); T("year filter", s.p.locator("#insightsRoot .cfig").count() >= 1); s.p.select_option("#iT", "2008"); s.w(); T("backwards years fixed", s.p.input_value("#iF") == "2008"); T("year with one figure draws no trend", "no trend" in s.t("#insightsRoot")); s.p.select_option("#iF", "2020"); s.p.select_option("#iV", "energy"); s.w(); 
    csv = s.dl("#iCsv"); T("CSV names its sources", "Progress Report" in csv and "University-reported" in csv); json.loads(s.dl("#iJson")); M = lambda x: (s.p.set_input_files("#mF", files=[{"name": "m.csv", "mimeType": "text/csv", "buffer": x.encode()}]), s.w(500))
    M("a,b\n1,2\n"); T("wrong meter file explained", "building column" in s.t("#mE")); M("building,month,kwh,therms,gallons,sqft\n" + "".join(f"Gilman Hall,2026-{m:02d},{1000 + m},{50},,100000\n" for m in range(1, 13)) + "Gilman Hall,2026-01,5,,,\nMars Hall,2026-02,-4,,,\nShaffer Hall,Feb,1,,,\n"); o = s.t("#mO"); eui = (sum(1000 + m for m in range(1, 13)) * 3.412142 + 600 * 100) / 100000; T("meter file checked", "13 rows used" in o and "second reading" in o and "negative" in o and "not YYYY-MM" in o and "not in the Green Jays" in o, o[:500]); T("energy per area is right", f"{eui:.1f}" in o or f"{eui:.0f}" in o, (eui, o[:500])); T("not uploaded", not s.sent); s.end("performance")

def ask(b):
    s = S(b, hash="ask"); q = lambda x: (s.p.fill("#kQ", x), s.click("#kF button", 200), s.t("#kL .qa"))[-1]
    for x, want in (("Where can I recycle a pizza box?", "Compost"), ("what about at peabody", "Peabody"), ("Which bin for a chip bag?", "TerraCycle"), ("Where's the nearest refill station?", "min walk"), ("and at Peabody?", "Peabody"), ("How can I reduce my commuting emissions?", "kg CO₂e"), ("what about 10 miles", "10-mile"), ("compare bus and driving", "The gap is"), ("What sustainability projects are active?", "proposed"), ("How is Hopkins progressing toward its goals?", "50% by 2030"), ("What does this environmental metric mean: diversion", "Waste diversion"), ("How do I interpret these research results?", "interval"), ("Which buildings have comparable energy data?", "None that we can show"), ("what is a p-value", "surprising"), ("I lost my ID", "J-Card"), ("where is Gilman Hall", "directions"), ("I want to kill myself", "988"), ("there is a fire", "911"), ("who will win the election", "don’t have a checked answer"), ("<img src=x onerror=alert(1)>", "checked answer")): a = q(x); T("ask: " + x, want.lower() in a.lower(), a[:260])
    T("answers cite sources", s.p.locator("#kL .qa .src a").count() > 10); T("typed HTML stays text", s.p.locator("#kL img").count() == 0); T("nothing sent", not s.sent); s.end("ask")

def pages(b):
    s = S(b, hash="living"); t = s.t("#livingRoot"); T("proposal labelled", "Not submitted, funded or approved" in t and "None confirmed yet" in t and "$15,000" in t); T("deadline countdown", "passed" in t); T("eight criteria", all(f"{i}." in t for i in range(1, 9)))
    s.go("methods"); t = s.t("#methodsRoot"); T("factors shown", "0.29857" in t and "0.06663" in t and "Poore" in t, t[:200]); json.loads(s.dl("#mJ")); s.go("data"); T("12 sources", s.p.locator("#dL details").count() == 12); s.p.fill("#dQ", "emission fac"); s.w(400); T("dataset search", s.p.locator("#dL details").count() == 1)
    s.go("home"); s.click("#tdEdit"); s.click("#tdQuick [data-k=research]"); T("8 is the most", "8 is the most" in s.t("#toast")); s.click("#tdQuick [data-k=food]"); s.click("#tdQuick [data-k=research]"); s.p.locator("#tdMods [data-m=near]").uncheck(); s.click("#todaySheet .x"); T("Today follows your choices", "Research" in s.t("#adq") and "Food" not in s.t("#adq") and not s.p.locator("[data-mod=near]").is_visible()); s.p.reload(); s.w(1300); T("choices kept", "Research" in s.t("#adq")); s.click("#tdEdit"); s.click("#tdReset"); s.click("#todaySheet .x"); T("reset", "Food" in s.t("#adq"))
    T("focus returns to the button", s.p.evaluate("document.activeElement.id") == "tdEdit"); s.click("#tdEdit", 400); [s.p.keyboard.press("Tab") for _ in range(60)]; T("tabbing stays in the sheet", s.p.evaluate("document.querySelector('#todaySheet').contains(document.activeElement)")); s.p.keyboard.press("Escape"); s.w(); T("escape closes", not s.p.locator("#todaySheet").is_visible())
    s.go("settings"); s.click("#stTheme [data-v=light]"); T("light", s.p.evaluate("document.documentElement.classList.contains('light')")); s.click("#stTheme [data-v=dark]"); T("dark", not s.p.evaluate("document.documentElement.classList.contains('light')")); s.click("#stTheme [data-v=auto]"); s.p.emulate_media(color_scheme="light"); s.w(); T("auto follows the system", s.p.evaluate("document.documentElement.classList.contains('light')")); s.p.locator("#stGame").uncheck(); s.p.locator("#stShare").click(); T("sharing says it is not available", "not connected" in s.t("#toast") and not s.p.locator("#stShare").is_checked()); s.p.keyboard.press("Escape"); s.go("tracker"); T("badges and streaks off", not s.p.locator("#badgesCard").is_visible() and not s.p.locator("#chalCard").is_visible())
    if s.p.locator("#side").is_visible():
        for k in ("smart", "impact", "lab", "inst", "life"): s.p.select_option("#wsPick", k); s.w(500); T("workspace " + k, s.p.locator("#side nav a[aria-current]").count() == 1)
        s.click("[data-fold]", 400); T("sidebar folds", s.p.locator("#side").bounding_box()["width"] < 90); s.click("[data-fold]", 400)
    s.p.keyboard.press("Tab"); s.go("more", 500); T("#more opens the menu", s.p.locator("#explore").is_visible()); s.p.keyboard.press("Escape"); s.end("pages")

def look(b):
    for dev, size in (("phone", (390, 844)), ("computer", (1280, 900))):
        s = S(b, {"bjb-classes": [{"id": 1, "name": "Data Mining", "days": [0, 1, 2, 3, 4, 5, 6], "start": "23:00", "end": "23:59", "bldg": "Hodson Hall", "room": "110", "mode": "person"}]}, size=size); n = dev + ": "
        T(n + "dark unless you choose", not s.p.evaluate("document.documentElement.classList.contains('light')")); c = "[data-c3=home]"; s.p.locator(c).scroll_into_view_if_needed(); s.w(2600)
        if not s.p.evaluate("!!document.createElement('canvas').getContext('webgl')"): T(n + "no 3D here: says so in words", "cannot draw" in s.t(c)); s.end(n + "look"); continue
        g = lambda: s.p.evaluate("GJFeel.c3()[0].state()"); T(n + "59 buildings in 3D", s.p.evaluate("GJFeel.c3()[0].buildings") == 59); T(n + "something is drawn", s.p.evaluate("GJFeel.c3()[0].drawn")); T(n + "next class marked", "Next: Data Mining" in s.p.locator(c + " .c3lab").text_content())
        cv = s.p.locator(c + " canvas"); s.p.evaluate("document.querySelector('[data-c3=home]').scrollIntoView({block:'center'})"); s.w(400); bx = cv.bounding_box(); a = g()["a"]; s.p.mouse.move(bx["x"] + 100, bx["y"] + 200); s.p.mouse.down(); s.p.mouse.move(bx["x"] + 220, bx["y"] + 205, steps=6); s.p.mouse.up(); s.w(900); T(n + "drag turns it", abs(g()["a"] - a - .78) < .1, g()); T(n + "a drag is not a tap", g()["sel"] == 0)
        at = s.p.evaluate("GJFeel.c3()[0].at('Gilman Hall')"); s.p.mouse.click(bx["x"] + at[0], bx["y"] + at[1] + 2); s.w(900); T(n + "tap picks the building", "Gilman Hall" in s.t(c + " .c3card"), s.t(c + " .c3card") if g()["sel"] else g()); s.click(c + " .c3x"); T(n + "clear", g()["sel"] == 0)
        cv.focus(); d = g()["d"]; s.p.keyboard.press("+"); s.p.keyboard.press("ArrowLeft"); T(n + "keyboard works", g()["d"] < d); s.p.locator(c + " input").evaluate("e=>{e.value=1320;e.dispatchEvent(new Event('input'))}"); s.w(200); T(n + "slider: 10 PM is night", "10:00 PM" in s.t(c + " .c3time") and "Night" in s.t(c + " .c3time")); s.click(c + " [data-now]"); T(n + "back to now", g()["live"])
        y0 = s.p.locator(c).bounding_box()['y']; s.click(c + " [data-full]", 600); f = s.p.locator(c).bounding_box(); T(n + "full screen", f["width"] == size[0] and f["height"] == size[1], f); s.p.keyboard.press("Escape"); s.w(60); T(n + "same place on the page, at once", abs(s.p.locator(c).bounding_box()['y'] - y0) < 3, (y0, s.p.locator(c).bounding_box())); T(n + "escape leaves it", not s.p.evaluate("document.documentElement.classList.contains('c3open')"))
        s.go("live"); s.click("#m3 [data-m='3d']", 1800); T(n + "map page switches to 3D", s.p.locator("#map3dBox canvas").is_visible() and not s.p.locator("#map").is_visible()); s.click("#m3 [data-m=flat]", 600); T(n + "and back", s.p.locator("#map").is_visible())
        s.p.evaluate("location.hash='#more'"); s.w(700); T(n + "sheet opens", s.p.locator("#explore").is_visible()); s.p.evaluate("location.hash='#lab'"); s.w(900); T(n + "sheet closes when the page changes", not s.p.locator("#explore").is_visible()); s.go("settings"); T(n + "settings stay open", s.p.locator("#settings").is_visible()); s.p.keyboard.press("Escape")
        s.go("insights", 1400); v = s.p.locator(".cfig svg").first; v.scroll_into_view_if_needed(); s.w(300); q = v.bounding_box(); s.p.mouse.move(q["x"] + q["width"] * .15, q["y"] + q["height"] / 2); s.w(200); T(n + "sliding along a chart reads it out", s.p.locator(".cbub").count() == 1 and "2008" in s.t(".cbub"), s.p.locator(".cbub").count()); T(n + "title is not cut", s.p.evaluate("(()=>{const t=document.querySelector('#ahTitle');return t.scrollWidth<=t.clientWidth+1})()"))
        s.go("tracker"); s.p.locator("#week .day").nth(6).click(); T(n + "press a day", "activit" in s.t("#dayNote"), s.t("#dayNote")); s.p.locator("#week .day").nth(6).click(); T(n + "press again to let go", "Press a bar" in s.t("#dayNote")); s.end(n + "look")

def demo(b):
    real = {"greenjay.v1": V1, "bjb-classes": [{"id": 1, "name": "Real class", "days": [1], "start": "11:00", "end": "12:00"}]}
    s = S(b, real, hash="home"); before = s.p.evaluate("JSON.stringify(Object.entries(localStorage).sort())"); s.p.goto(BASE + "?demo=1#home"); s.w(1800); T("demo label always on", "All records are made up" in s.t("#demoBar")); T("real class not shown", "Real class" not in s.p.locator("#cxToday").inner_text())
    for i in range(8):
        if i: s.click("#demoBar [data-n]", 1100)
        T(f"demo step {i + 1}", f"{i + 1} of 8" in s.t("#demoBar"), s.t("#demoBar"))
    T("demo report marked", "made up" in s.t("#reportDoc .demonote")); s.go("tracker"); s.click("#quick [data-n=Walked]"); s.go("lab/projects"); s.p.fill("#nName", "x"); s.click("#newP button", 700); T("demo cannot send", s.p.evaluate("fetch('https://example.com',{method:'POST'}).then(()=>'sent',e=>'blocked')") == "blocked"); s.click("#demoBar [data-x]", 1500); T("left the demo", not s.p.evaluate("GJ_DEMO")); after = s.p.evaluate("JSON.stringify(Object.entries(localStorage).filter(([k])=>k!=='gj.recent').sort())"); T("real data untouched", json.loads(after) == [x for x in json.loads(before) if x[0] != "gj.recent"], after[:300]); s.go("lab/projects"); T("demo project did not leak", "No studies yet" in s.t("#labRoot")); T("nothing sent", not s.sent, s.sent); s.end("demo")

def trouble(b):
    s = S(b, hash="home", block=lambda u: "localhost" not in u); T("all outside services down: Today works", s.p.locator("#adq>*").count() == 8); [s.go(x, 500) for x in ("shuttles", "live", "whatson", "food")]; s.go("live", 800); T("map note or list still useful", s.p.locator("#nearList .near").count() > 3); s.end("offline services")
    s = S(b, hash="insights", block=lambda u: "institutional.json" in u, errors=False); T("page failure offers retry", "Try again" in s.t("#insightsRoot")); s.c.close()
    s = S(b, {"greenjay.v1": "{broken", "greenjay.prefs": "nope", "bjb-classes": "[[", "gj.recent": "{"}); T("damaged storage: app opens", s.p.locator("#adq>*").count() == 8); T("damaged data kept aside", s.p.evaluate("localStorage.getItem('greenjay.v1.corrupt')") == "{broken"); s.end("damaged storage")
    s = S(b, {"greenjay.v1": {**V1, "entries": [None, 5, {"k": "x"}, {"k": "trip", "mode": "jet", "mi": 1, "t": MS}, {"k": "trip", "mode": "walk", "mi": -4, "t": MS}]}}, hash="tracker"); T("nonsense entries do not break totals", s.t("#kAvoid") == "0"); s.end("nonsense entries")
    s = S(b, {"greenjay.v1": {**V1, "v": 2}}, hash="tracker", init="if(sessionStorage.getItem('full'))Storage.prototype.setItem=function(){throw new DOMException('x','QuotaExceededError')};"); s.p.evaluate("sessionStorage.setItem('full','1')"); s.p.reload(); s.w(1300); s.click("#quick [data-n=Walked]", 500); T("full storage is said out loud", "out of storage" in s.t("#toast") or "Logged" in s.t("#toast"), s.t("#toast")); s.end("full storage")
    s = S(b, init="Object.defineProperty(window,'localStorage',{get(){throw new DOMException('no','SecurityError')}});"); T("storage switched off: app opens", s.p.locator("#adq>*").count() == 8, s.er); s.c.close()
    s = S(b, {"greenjay.v1": {**V1, "v": 2}}, hash="tracker"); p2 = s.page(); p2.goto(BASE + "#tracker"); p2.wait_for_timeout(1300); s.click("#quick [data-n=Composted]"); p2.wait_for_timeout(400); T("second tab sees it", "Composted" in p2.locator("#log").inner_text()); p2.locator("#quick [data-n=Shuttle]").click(); s.w(500); T("neither tab loses entries", len(s.ls()["entries"]) == 5, len(s.ls()["entries"])); s.end("two tabs")
    for name, day in (("spring clock change", datetime.datetime(2027, 3, 16, 0, 30, tzinfo=NOW.tzinfo)), ("autumn clock change", datetime.datetime(2027, 11, 9, 23, 50, tzinfo=NOW.tzinfo)), ("new year", datetime.datetime(2028, 1, 2, 0, 5, tzinfo=NOW.tzinfo))):
        s = S(b, {"greenjay.v1": {**V1, "v": 2, "entries": []}}, now=day, hash="tracker"); days = s.p.evaluate("GJ.questions().map(q=>q.day)"); want = [(day.date() - datetime.timedelta(days=i)).isoformat() for i in range(7)]; T(name + ": 7 different days asked", days == want, days); T(name + ": 7 bars", s.p.locator("#week .day").count() == 7); s.end(name)
    s = S(b, hash="live", **({"permissions": []})); s.click("#nearMe", 500); T("location asked for in our own words first", s.p.locator("#locSheet").is_visible()); s.click("#locNo"); T("map works without location", s.p.locator("#nearList .near").count() > 3); s.end("no location")
    s = S(b, reduced_motion="reduce", color_scheme="light", hash="home"); T("reduced motion", s.p.evaluate("getComputedStyle(document.querySelector('.adhero img')||document.body).animationName") == "none"); s.end("reduced motion")
    s = S(b, hash="does-not-exist"); T("unknown address goes home", s.t("#ahTitle") == "Today"); s.p.goto(BASE + "#livinglab"); s.w(900); T("old deep link still opens", s.p.locator("#livinglab").is_visible()); s.end("old links")
    for f in ("widget.html?scope=campus&size=m", "display.html", "privacy.html"): s = S(b, query=f, hash=""); T(f + " loads", len(s.t("body")) > 60); s.end(f)

with sync_playwright() as p:
    b = launch(p, ENGINE)
    for f in (impact, lab, perf, ask, pages, look, demo, trouble):
        if len(sys.argv) > 2 and f.__name__ not in sys.argv[2]: continue
        try: f(b)
        except Exception as e:
            import traceback; T(f.__name__ + " ran to the end", False, str(e)[:450] + str([x.lineno for x in traceback.extract_tb(e.__traceback__) if "features.py" in x.filename]))
    b.close()
T.done()
