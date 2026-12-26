import sys
from playwright.sync_api import sync_playwright
B="https://sahiljangra12.github.io/jhu-sustainability-app/"; bad=0
def T(n,ok,x=""):
    global bad; bad+=not ok; print("LIVE", "PASS" if ok else "FAIL", n, str(x)[:300])
with sync_playwright() as p:
    b=getattr(p,sys.argv[1]).launch(); c=b.new_context(viewport={"width":390,"height":844}); g=c.new_page(); er=[]; miss=[]
    g.on("pageerror",lambda e:er.append(str(e)[:200])); g.on("response",lambda r:miss.append(r.url) if r.status>=400 and "sahiljangra12" in r.url else None)
    g.goto(B); g.wait_for_timeout(6000); reg=g.evaluate("navigator.serviceWorker.getRegistrations().then(r=>r.map(x=>[x.scope,x.active&&x.active.state]))"); T("service worker registered by the app",bool(reg),reg)
    k=g.evaluate("caches.keys()"); T("saved copy is v48","greenjays-v48" in k,k)
    for h in "home campus classes shuttles food whatson health services places safety howto live guide footprint waste reports office tracker involved groupsCard livinglab lab lab/projects lab/pilot insights living ask methods data".split():
        g.evaluate(f"location.hash='#{h}'"); g.wait_for_timeout(1500); T(h,g.evaluate("(()=>{const v=document.querySelector('.view.on');return !!v&&!/Try again/.test(v.innerText)&&document.documentElement.scrollWidth<=innerWidth+1})()"))
    g.evaluate("location.hash='#shuttles'"); g.wait_for_timeout(5000); T("shuttle page text",True,g.locator("#cxPage").inner_text()[:250].replace("\n"," | "))
    T("no script errors",not er,er); T("no missing files",not miss,miss)
    if sys.argv[1]!="webkit":
        c.set_offline(True); g.reload(); g.wait_for_timeout(2500); T("opens offline",g.locator("#adq>*, .view.on").count()>0); c.set_offline(False)
    d=c.new_page(); d.goto(B+"?demo=1"); d.wait_for_timeout(3000); T("demo is labelled","made up" in d.locator("#demoBar").inner_text()); b.close()
sys.exit(bool(bad))
