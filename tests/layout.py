"""Every page at every size, in both themes: nothing overflows, no broken files, every button and link has a name, automated accessibility.
Usage: python tests/layout.py [chromium|firefox|webkit] [quick]"""
import json, sys
from support import N, NOW, MS, OUT, Tally, launch, mk, serve
from playwright.sync_api import sync_playwright
ENGINE = sys.argv[1] if len(sys.argv) > 1 else "chromium"; QUICK = "quick" in sys.argv; T = Tally("layout " + ENGINE); BASE = serve()
PAGES = "home campus classes shuttles food whatson health services places safety howto live buildings guide footprint waste reports office tracker involved groupsCard livinglab lab lab/projects lab/pilot lab/analyze insights living ask methods data review review/tour review/criteria review/budget review/timeline review/team review/sources review/package pilot pilot/stations pilot/stations/SIM-A1 pilot/audits pilot/audits/new pilot/messages pilot/results pilot/planner pilot/protocol pilot/quality pilot/people pilot/costs pilot/reports station/SIM-A1/hw-res lab/learn lab/learn/stats".split()
SIZES = [(320, 568), (360, 740), (375, 812), (390, 844), (393, 852), (430, 932), (768, 1024), (820, 1180), (1024, 768), (1280, 800), (1440, 900), (1920, 1080), (2560, 1440), (844, 390)]
CHECK = """()=>{document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}});const wide=document.documentElement.classList.contains('wide'),M=wide?document.querySelector('.main'):document.documentElement,out=[];if(M.scrollWidth>M.clientWidth+1)out.push('page wider than screen by '+(M.scrollWidth-M.clientWidth));
 const all=[...document.querySelectorAll('.view.on *,.side *,.appbar *,.apphead *')];document.querySelectorAll('.view.on .cxhost').forEach(h=>h.shadowRoot&&all.push(...h.shadowRoot.querySelectorAll('*')));const W=innerWidth;
 for(const e of all){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(/^(BUTTON|A|H1|H2|H3|B|P|LI|SPAN|DT|DD)$/.test(e.tagName)&&c.display!=='inline'&&c.overflowX==='visible'&&e.clientWidth>0&&!e.classList.contains('vh')&&!e.classList.contains('tick')&&e.scrollWidth>e.clientWidth+2)out.push('cut: '+e.tagName+'.'+e.className+' '+e.textContent.trim().slice(0,28));
  if(/^(BUTTON|A)$/.test(e.tagName)&&!(e.textContent.trim()||e.getAttribute('aria-label')||e.title))out.push('no name: '+e.outerHTML.slice(0,90));
  if(/^(BUTTON|SELECT)$/.test(e.tagName)&&r.width>0&&(r.height<24||r.width<24))out.push('too small: '+e.className+' '+e.textContent.trim().slice(0,20)+' '+Math.round(r.width)+'x'+Math.round(r.height))}
 return [...new Set(out)].slice(0,6)}"""
with sync_playwright() as p:
    b = launch(p, ENGINE); bad = []
    for theme in ("dark", "light"):
        for w, h in (SIZES if not QUICK else [(320, 568), (390, 844), (820, 1180), (1440, 900)]):
            touch = w < 1100; c = b.new_context(viewport={"width": w, "height": h}, color_scheme=theme, timezone_id="America/New_York", has_touch=touch); hh, _ = mk(MS); c.route("**/*", hh); c.add_init_script("sessionStorage.setItem('gj.l','1');localStorage.setItem('greenjay.prefs',JSON.stringify({theme:'%s'}))" % theme); pg = c.new_page(); pg.clock.install(time=NOW); er = []
            pg.on("pageerror", lambda e: er.append(str(e)[:200])); pg.on("response", lambda r: bad.append(r.url) if r.status >= 400 and "localhost" in r.url else None); pg.goto(BASE); pg.wait_for_timeout(900)
            for x in PAGES:
                pg.evaluate(f"location.hash='#{x}'"); pg.wait_for_timeout(260 if not any(k in x for k in ("lab", "pilot", "review", "station")) else 420); o = pg.evaluate(CHECK); T(f"{theme} {w}x{h} {x}", not o, o)
            T(f"{theme} {w}x{h} no script errors", not er, er[:3]); c.close()
    T("no broken files", not bad, sorted(set(bad))[:8])
    if ENGINE == "chromium":
        axe = open(N + "axe-core/axe.min.js").read(); found = {}
        for theme in ("dark", "light"):
            for w, h in ((390, 844), (1440, 900)):
                c = b.new_context(viewport={"width": w, "height": h}, color_scheme=theme, timezone_id="America/New_York", reduced_motion="reduce"); hh, _ = mk(MS); c.route("**/*", hh); c.add_init_script("sessionStorage.setItem('gj.l','1');localStorage.setItem('greenjay.prefs',JSON.stringify({theme:'%s'}))" % theme); pg = c.new_page(); pg.clock.install(time=NOW); pg.goto(BASE + "?demo=1"); pg.wait_for_timeout(1500); pg.evaluate(axe)
                for x in PAGES + ["lab/projects/demo", "lab/analyze/demo", "lab/projects/demo/report", "sheet:settings", "sheet:more", "sheet:log", "sheet:tdEdit"]:
                    if x.startswith("sheet:"):
                        pg.evaluate("location.hash='#home'"); pg.wait_for_timeout(400); k = x[6:]; pg.evaluate(f"location.hash='#{k}'" if k in ("settings", "more", "log") else f"document.querySelector('#{k}').click()")
                    else: pg.evaluate(f"location.hash='#{x}'")
                    pg.wait_for_timeout(700); r = pg.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes.slice(0,2).map(n=>n.target.flat().join(' ')+' | '+(n.any[0]?.message||n.all[0]?.message||n.none[0]?.message||'').slice(0,170))]))")
                    # pins that touch on a dense map: WCAG 2.5.8 allows it (position is essential) and the list under the map does the same job
                    if x == 'live': r = [v for v in r if not (v[0] == 'target-size' and all('pmark' in n for n in v[3]))]
                    for v in r: found.setdefault(v[0], []).append([theme, w, x, v[1], v[2], v[3]])
                    T(f"accessibility {theme} {w} {x}", not [v for v in r if v[1] in ("serious", "critical")], [(v[0], v[2], v[3][:1]) for v in r][:4])
                    if x.startswith("sheet:"): pg.keyboard.press("Escape"); pg.wait_for_timeout(250)
                c.close()
        (OUT / "axe.json").write_text(json.dumps(found, indent=1))
    b.close()
T.done()
