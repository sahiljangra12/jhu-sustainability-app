"""Regression: everything Green Jays could do before 2.0 still works. Usage: python tests/regression.py [chromium|firefox|webkit] [ph,sm,pad,dk]"""
import json, re, sys
from support import MS as ms, NOW, OUT, Tally, launch, mk, serve
from playwright.sync_api import sync_playwright
ENGINE = sys.argv[1] if len(sys.argv) > 1 else "chromium"; WHICH = (sys.argv[2] if len(sys.argv) > 2 else "ph,sm,pad,dk").split(",")
T = Tally("regression " + ENGINE); BASE = serve(); SHOT = ()
def until(pg,f,ms=5000):  # the page may need longer on a slow machine; the condition itself is not loosened
    while True:
        try: ok=f()
        except Exception: ok=False
        if ok or ms<=0: return ok
        pg.wait_for_timeout(100); ms-=100
def go(pg,h,w=650): pg.evaluate(f"location.hash='#{h}'"); pg.wait_for_timeout(w)
def run(b,dn,w,h,touch):
    c=b.new_context(viewport={"width":w,"height":h},has_touch=touch,**({"is_mobile":touch} if ENGINE!="firefox" else {}),timezone_id="America/New_York",geolocation={"latitude":39.3290,"longitude":-76.6175},permissions=["geolocation"]+(["clipboard-read","clipboard-write"] if ENGINE=="chromium" else []),accept_downloads=True)
    c.add_init_script("sessionStorage.setItem('gj.l','1')"); hh,st=mk(ms); c.route("**/*",hh); c.set_default_timeout(5000)
    pg=c.new_page(); pg.clock.install(time=NOW); er=[]
    pg.on("pageerror",lambda e:er.append((e.stack or str(e))[:500])); pg.on("console",lambda m:er.append(m.text[:300]) if m.type=="error" and "ERR_FAILED" not in m.text else None)
    pg.on("dialog",lambda d:d.accept())
    pg.goto(BASE); pg.wait_for_timeout(1500)
    txt=lambda s:pg.locator(s).first.inner_text()
    T(dn+" home setup card",pg.locator("#cxToday .setup").count()==1)
    T(dn+" jhmi pill",pg.locator("#jhmiPill").is_visible() and "Barnes" in txt("#jhmiPill"),pg.locator("#jhmiPill").inner_text())
    T(dn+" weather once","38°F" in txt("#adWx") and pg.locator("#ahTemp").inner_text()=="")
    T(dn+" quick buttons",pg.locator("#adq>*").count()==8)
    for s,ps in(("adg",("progress","groups","news","events")),):
        for q in ps:
            pg.locator(f"[data-tabs={s}] [data-pane={q}]").click(); pg.wait_for_timeout(60)
            T(dn+" tab "+q,pg.locator(f"[data-in={s}]:visible").count()==1 and pg.locator(f"[data-in={s}][data-p={q}]").is_visible())
    for a,q in(("livinglab","money"),("groupsCard","groups"),("eventsCard","events"),("newsCard",None),("findCard",None),("mapCard",None)):
        pg.evaluate(f"location.hash='#{a}'"); pg.wait_for_timeout(700)
        T(dn+" link opens "+a,until(pg,lambda:pg.locator(f".view #{a}").first.is_visible() and (not q or pg.locator(f"[data-in=inv][data-p={q}]").is_visible())))
    pg.evaluate("location.hash='#groupsCard'"); pg.wait_for_timeout(300)
    n0=pg.locator("#orgs .grp").count(); pg.locator("#grpMore").click(); T(dn+" show all groups",n0==8 and pg.locator("#orgs .grp").count()>20)
    pg.fill("#grpQ","wind"); T(dn+" group search",0<pg.locator("#orgs .grp").count()<5); pg.fill("#grpQ","")
    pg.evaluate("location.hash='#tracker'"); pg.wait_for_timeout(400)
    pg.locator("#quick [data-n=Walked]").click(); pg.wait_for_timeout(500); T(dn+" quick log asks building",pg.locator("#suBuilding").is_visible()); pg.keyboard.press("Escape"); pg.wait_for_timeout(500)
    pg.evaluate("(()=>{const s=document.querySelector('#myBuilding');s.value=[...s.options][1].value;s.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(200)
    for q in("Walked","Shuttle","Plant meal","Reusable cup","Composted"):
        a0=pg.locator("#log .ent").count(); pg.locator(f'#quick [data-n="{q}"]').click(); pg.wait_for_timeout(150); T(dn+" quick "+q,pg.locator("#log .ent").count()==a0+1)
    T(dn+" no comparison, no saving",txt("#kAvoid")=="0" and txt("#kActs")=="5" and "of 8 earned" in txt("#bdgN") and not pg.locator("#weekCard.empty").count(),txt("#kAvoid"))
    pg.locator("#quick [data-log]").click(); pg.wait_for_timeout(400); T(dn+" more opens log sheet",pg.locator("#lsGrid button").count()==12); pg.keyboard.press("Escape"); pg.wait_for_timeout(500)
    pg.locator("#exact summary").click(); a0=pg.locator("#log .ent").count(); pg.locator("#f-trip [type=submit]").click(); pg.wait_for_timeout(200); T(dn+" exact trip",pg.locator("#log .ent").count()==a0+1)
    if dn in SHOT: pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(5000); pg.screenshot(path=f"{OUT}/used_{dn}.png",full_page=True)
    while pg.locator("#log .ent [data-l]").count(): pg.locator("#log .ent [data-l]").first.click()
    pg.evaluate("(()=>{const s=document.querySelector('#myBuilding');s.value='';s.dispatchEvent(new Event('change',{bubbles:true}));location.hash='#home'})()"); pg.wait_for_timeout(500)
    T(dn+" home events","pizza" in txt("#cxPlan #eventsCard"))
    # wizard
    pg.locator("#cxToday [data-wizard]").click(); pg.wait_for_timeout(400)
    pg.fill("#w-name","Sam"); pg.locator('.opt:has-text("new this year")').click(); pg.locator("[data-wiz=next]").click()
    pg.locator(".opt:has-text(\"Master's\")").click(); pg.locator(".opt:has-text('Engineering')").click(); pg.locator(".opt:has-text('Yes')").click(); pg.locator("[data-wiz=next]").click()
    pg.locator(".opt:has-text('Off campus')").click(); pg.locator(".opt:has-text('JHU shuttles')").click(); pg.locator("[data-wiz=next]").click()
    pg.fill("#wc-name","Data Mining"); pg.locator(".days label:has-text('Mon')").click(); pg.fill("#wc-start","11:00"); pg.fill("#wc-end","12:15"); pg.locator("[data-classform] [type=submit]").click(); pg.wait_for_timeout(200)
    T(dn+" wizard class added","Data Mining" in txt(".wiz-classes"))
    pg.locator("[data-wiz=next]").click(); pg.locator(".opt:has-text('Jobs')").click(); pg.locator(".opt:has-text('Halal')").click(); pg.locator("[data-wiz=next]").click(); pg.wait_for_timeout(700)
    T(dn+" next class","Data Mining" in txt("#cxToday .next") and "Starts in" in txt("#cxToday .next") and "Leave by 10:45" in txt("#cxToday .next"),txt("#cxToday .next"))
    T(dn+" umbrella advice","umbrella" in txt("#wxNote"))
    T(dn+" school shared",pg.evaluate("JSON.parse(localStorage['greenjay.v1']).dept")=="Whiting School of Engineering")
    T(dn+" checklist",pg.locator("#cxPlan .next-steps").count()==1)
    n0=txt("#cxPlan .cl-count"); pg.locator("#cxPlan .cl .tick").first.click(); pg.wait_for_timeout(300); T(dn+" checklist tick",txt("#cxPlan .cl-count")!=n0)
    pg.screenshot(path=f"{OUT}/f_{dn}_home.png")
    # classes
    go(pg,"classes"); T(dn+" title",txt("#ahTitle")=="Classes")
    T(dn+" back shown",pg.locator("#ahBack").is_visible())
    pg.locator("#cxPage [data-addclass]").click(); pg.wait_for_timeout(300); pg.fill("#cf-name","AI Systems"); pg.locator(".seg label:has-text('Online')").click(); T(dn+" online hides place",not pg.locator("[data-show=place]").is_visible()); 
    T(dn+" term end default",pg.input_value("#cf-until")=="2027-04-30",pg.input_value("#cf-until"))
    pg.locator("[data-classform] [type=submit]").click(); T(dn+" needs day","at least one day" in txt(".msg"))
    pg.locator(".days label:has-text('Tue')").click(); pg.locator("[data-classform] [type=submit]").click(); pg.wait_for_timeout(500)
    T(dn+" week has both",pg.locator("#cxPage .cls").count()==2)
    pg.locator(".cls:has-text('AI Systems') [data-edit]").last.click(); pg.wait_for_timeout(300); pg.fill("#cf-name","AI Systems II"); pg.locator("[data-classform] [type=submit]").click(); pg.wait_for_timeout(500); T(dn+" edit class","AI Systems II" in txt("#cxPage .week"))
    with pg.expect_download() as d: pg.locator("#icsBtn").click()
    ics=open(d.value.path()).read(); T(dn+" ics until",ics.count("UNTIL=20270430")==2,ics[-400:]); pg.wait_for_timeout(300); pg.locator("#sheet [data-close]").first.click(); pg.wait_for_timeout(350)
    T(dn+" sheet closed",not pg.locator("#sheet").is_visible())
    # canvas + deadlines
    pg.locator("#cxPage [data-canvas]").first.click(); pg.wait_for_timeout(300); pg.set_input_files("#cvFile",files=[{"name":"x.ics","mimeType":"text/calendar","buffer":b"hello"}]); pg.wait_for_timeout(300); T(dn+" bad file refused","isn't a calendar" in txt("#cvStatus"))
    ics="BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:event-assignment-9\r\nDTSTART:20270210T045900Z\r\nSUMMARY:Homework 3 [EN.553.613.01.SP27 Applied Stats]\r\nURL:https://canvas.jhu.edu/x\r\nEND:VEVENT\r\nEND:VCALENDAR"
    pg.set_input_files("#cvFile",files=[{"name":"user.ics","mimeType":"text/calendar","buffer":ics.encode()}]); pg.wait_for_timeout(700); T(dn+" canvas deadline","Homework 3" in txt("#cxPage #due") and "Update from Canvas" in txt("#cxPage #due"),txt("#cxPage #due"))
    pg.locator("#cxPage [data-adddue]").click(); pg.wait_for_timeout(300); pg.fill("#dTitle","Read chapter 4"); pg.locator("#dueForm [type=submit]").click(); pg.wait_for_timeout(500); T(dn+" manual deadline","Read chapter 4" in txt("#cxPage #due"))
    pg.locator("#cxPage [data-done]").first.click(); pg.wait_for_timeout(600); T(dn+" deadline done",pg.locator("#cxPage .due-list.big").first.locator("li").count()==1)
    pg.locator("#cxPage [data-reminders]").click(); pg.wait_for_timeout(400)
    with pg.expect_download() as d: pg.locator("[data-ics-due]").click()
    T(dn+" reminders ics","BEGIN:VALARM" in open(d.value.path()).read()); pg.keyboard.press("Escape"); pg.wait_for_timeout(350); T(dn+" esc closes",not pg.locator("#sheet").is_visible())
    # pdf import
    pg.locator("#cxPage .week-actions [data-import]").click(); pg.wait_for_timeout(300); pg.locator("details.paste summary").click(); pg.fill("#impText","EN.553.636 (01) Introduction to Data Science  MWF 1:30PM - 2:20PM  Hodson 110"); pg.locator("#impParse").click(); pg.wait_for_timeout(400)
    T(dn+" paste import","Found 1 class" in txt("#sheetTitle"),txt("#sheetBody")); 
    if pg.locator("[data-imp-save]").count(): pg.locator("[data-imp-save]").click(); pg.wait_for_timeout(700); T(dn+" import saved",pg.locator("#cxPage .cls").count()==5,pg.locator("#cxPage .cls").count())
    pg.screenshot(path=f"{OUT}/f_{dn}_classes.png")
    # tools
    pg.locator("#cxPage [data-tools=gpa]").click(); pg.wait_for_timeout(300); T(dn+" gpa",txt(".big-num")=="3.63",txt(".big-num")); pg.select_option("#gg0","C"); pg.wait_for_timeout(100); T(dn+" gpa updates",txt(".big-num")!="3.63"); pg.locator("[data-gpa-add]").click(); T(dn+" gpa add",pg.locator(".gpa-row").count()==4)
    pg.locator("[data-tooltab=final]").click(); T(dn+" final","94.7%" in txt(".result"),txt(".result")); pg.locator("[data-final=w]").fill("50"); T(dn+" final recalculates","92.0%" in txt(".result"),txt(".result"))
    pg.locator("[data-tooltab=timer]").click(); pg.locator("#tmrBtn").click(); pg.clock.run_for(3000); T(dn+" timer runs",txt("#tmr")!="25:00" and pg.title().startswith("24:"),pg.title()); pg.locator("[data-tmr=reset]").click(); T(dn+" title restored","Green Jays" in pg.title(),pg.title()); pg.locator("#sheet [data-close]").first.click(); pg.wait_for_timeout(350)
    # shuttles
    go(pg,"shuttles"); T(dn+" stops",pg.locator(".stop-list li").count()==4 and "Now" in txt(".stop-list")); 
    pg.locator("[data-near-on]").click(); pg.wait_for_timeout(700); T(dn+" near me",pg.locator(".near-list li").count()==3)
    pg.locator("[data-shuttlemap]").click(); pg.wait_for_timeout(900); T(dn+" shuttle map",pg.locator("#shuttleMap .bus-pin").count()==1 and pg.locator("#shuttleMap .leaflet-tile").count()>0)
    pg.screenshot(path=f"{OUT}/f_{dn}_shuttles.png")
    pg.locator(".route-chip:has-text('Remington')").click(); pg.wait_for_timeout(400); T(dn+" other route","No buses running" in txt("#shuttleStops"))
    # call confirm + copy + guide + star
    pg.locator("#cxPage a.call").first.click(); pg.wait_for_timeout(300); T(dn+" call asks first","Confirm call" in txt("#sheetBody")); pg.locator("#sheet button[data-copy]").click(); pg.wait_for_timeout(200); T(dn+" toast above sheet",pg.locator("#cxPop #toast").is_visible()); pg.locator("#sheet [data-close]").first.click(); pg.wait_for_timeout(350)
    pg.locator("#cxPage .card [data-guide]").first.click(); pg.wait_for_timeout(300); T(dn+" guide",pg.locator("#sheet .steps li").count()>2); pg.screenshot(path=f"{OUT}/f_{dn}_guide.png"); pg.locator("#sheet .sheet-actions [data-close]").click(); pg.wait_for_timeout(350)
    pg.locator("#cxPage .star").first.click(); go(pg,"campus"); T(dn+" pinned","JHMI" in txt("#cxPage .cx"))
    pg.screenshot(path=f"{OUT}/f_{dn}_campus.png")
    T(dn+" picks","Picked for you" in txt("#cxPage .cx"))
    # events
    go(pg,"whatson"); T(dn+" events",until(pg,lambda:pg.locator("#events .ev-list li").count()==3),pg.locator("#events .ev-list li").count()); pg.locator("[data-foodonly]").click(); pg.wait_for_timeout(200); T(dn+" free food",pg.locator("#cxPage #events .ev-list li").count()==1); pg.locator("[data-foodonly]").click(); pg.wait_for_timeout(200); pg.locator("[data-evcat=learn]").click(); pg.wait_for_timeout(200); T(dn+" type filter",pg.locator("#cxPage #events .ev-list li").count()==1)
    with pg.expect_download() as d: pg.locator("#cxPage [data-ev-ics]").first.click()
    T(dn+" event ics","SUMMARY:Career" in open(d.value.path()).read())
    # search
    if touch: go(pg,"home"); pg.locator(".apphome .findbar2").click()
    else: pg.keyboard.press("/")
    pg.wait_for_timeout(400); T(dn+" search focus",pg.evaluate("document.querySelector('#cxPop').shadowRoot.activeElement?.id")=="q")
    for q,w0 in(("lost id","J-Card"),("pizza box","Which bin: pizza box"),("shuttle","Shuttles"),("gilman","Gilman Hall"),("grant","Get involved"),("zzzz","Nothing matches")):
        pg.fill("#sheet #q",q); pg.wait_for_timeout(200); T(dn+" search "+q,w0 in txt("#results"),txt("#results")[:200])
    pg.fill("#sheet #q","pizza box"); pg.wait_for_timeout(200); pg.screenshot(path=f"{OUT}/f_{dn}_search.png"); pg.locator("[data-green]:has-text('Which bin')").first.click(); pg.wait_for_timeout(1200); T(dn+" bin from search",until(pg,lambda:pg.evaluate("location.hash")=="#guide" and "pizza box" in txt("#answer")),txt("#answer"))
    # safety
    go(pg,"safety"); pg.locator("#cxPage [data-sos]").click(); pg.wait_for_timeout(300); T(dn+" sos",pg.locator(".sos-list li").count()==11)
    with pg.expect_download() as d: pg.locator("[data-sos-vcf]").click()
    T(dn+" vcf",open(d.value.path()).read().count("BEGIN:VCARD")>=9); pg.locator("#sheet [data-close]").first.click(); pg.wait_for_timeout(350)
    # feedback
    go(pg,"campus"); pg.fill("#cxPage .fb-form textarea","Nice app, please add bikes"); pg.locator("#cxPage .fb-form [type=submit]").click(); pg.wait_for_timeout(400); T(dn+" feedback sent","Thank you" in txt("#cxPage .fb-tile") and len(st["fb"])==1 and "Green Jays feedback" in st["fb"][0])
    # settings
    go(pg,"settings"); T(dn+" settings",pg.locator("#settings").is_visible()); pg.locator("#settings [data-st=student]").first.click(); pg.wait_for_timeout(400); T(dn+" student settings",pg.locator("#sheet .setlist").is_visible() and not pg.locator("#settings").is_visible())
    with pg.expect_download() as d: pg.locator("[data-backup]").click()
    bk=d.value.path(); j=json.load(open(bk)); T(dn+" backup",j["app"]=="green-jays" and "bjb-classes" in j["data"] and "greenjay.v1" in j["data"] and json.loads(j["data"]["bjb-due"])["feed"]=="")
    pg.locator("#sheet [data-close]").first.click(); pg.wait_for_timeout(350)
    go(pg,"settings"); pg.locator("#stHc").click(); T(dn+" contrast",pg.evaluate("document.documentElement.classList.contains('hc')&&document.querySelector('#cxPage').shadowRoot.querySelector('.cx').classList.contains('hc')")); pg.screenshot(path=f"{OUT}/f_{dn}_hc.png"); pg.locator("#stHc").click()
    # green log still works
    pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
    pg.locator("#fab").click(); pg.wait_for_timeout(500); T(dn+" setup before log",pg.locator("#setup").is_visible()); pg.select_option("#suBuilding",index=1)
    for _ in range(3): pg.locator("#suNext").click(); pg.wait_for_timeout(250)
    if pg.locator("#logSheet").is_visible()==False: pg.keyboard.press("Escape"); pg.locator("#fab").click(); pg.wait_for_timeout(400)
    pg.locator("#lsGrid button").first.click(); pg.wait_for_timeout(300); T(dn+" action logged",pg.evaluate("JSON.parse(localStorage['greenjay.v1']).entries.length")>=1)
    # erase
    go(pg,"settings"); pg.locator("[data-st=erase]").click(); pg.wait_for_timeout(1800); T(dn+" erase all",pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('bjb-')).length")==0 and pg.locator("#cxToday .setup").count()==1,pg.evaluate("Object.keys(localStorage)"))
    # restore
    go(pg,"settings"); pg.locator("#settings [data-st=student]").last.click(); pg.wait_for_timeout(300); pg.set_input_files("[data-restore]",files=[{"name":"b.json","mimeType":"application/json","buffer":open(bk,'rb').read()}]); pg.clock.run_for(800); pg.wait_for_timeout(1600); T(dn+" restore",pg.evaluate("JSON.parse(localStorage['bjb-classes']||'[]').length")==3,pg.evaluate("localStorage['bjb-classes']"))
    # back button
    go(pg,"campus"); go(pg,"food"); pg.locator("#ahBack").click(); pg.wait_for_timeout(600); T(dn+" back",pg.evaluate("location.hash")=="#campus")
    # overflow on every page
    for x in "home lab insights living ask methods data campus classes shuttles food whatson health services places safety howto live involved tracker footprint waste guide reports buildings office".split():
        go(pg,x,450)
        o=pg.evaluate("""()=>{const W=innerWidth,m=document.querySelector('.main'),out=[];if(document.documentElement.scrollWidth>W+1)out.push('page '+document.documentElement.scrollWidth);
         const vis=[...document.querySelectorAll('.view.on')];const all=[];vis.forEach(v=>{all.push(...v.querySelectorAll('*'));v.querySelectorAll('.cxhost').forEach(h=>h.shadowRoot&&all.push(...h.shadowRoot.querySelectorAll('*')))});
         for(const e of all){if(!e.offsetParent)continue;const cs=getComputedStyle(e);if(!e.classList.contains('tick')&&e.scrollWidth>e.clientWidth+2&&cs.overflowX==='visible'&&e.clientWidth>0&&/^(BUTTON|A|B|H\\d|SPAN|P|LI)$/.test(e.tagName)&&cs.display!=='inline')out.push(e.tagName+'.'+e.className+' '+e.textContent.trim().slice(0,30)+' '+e.scrollWidth+'>'+e.clientWidth)}
         return out.slice(0,6)}""")
        T(f"{dn} overflow {x}",not o,o)
    T(dn+" no script errors",not er,er)
    c.close()
with sync_playwright() as p:
    b = launch(p, ENGINE)
    for d in [("ph", 390, 844, True), ("sm", 360, 740, True), ("pad", 820, 1180, True), ("dk", 1440, 900, False)]:
        if d[0] not in WHICH: continue
        try: run(b, *d)
        except Exception as e:
            import traceback; T(d[0] + " ran to the end", False, str(e)[:500] + str([f.lineno for f in traceback.extract_tb(e.__traceback__) if "regression.py" in f.filename]))
    b.close()
T.done()
