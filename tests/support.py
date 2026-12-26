"""Shared by the browser tests: a local server, the browsers, and stand-ins for every outside service.
All outside answers here are MOCKED. Live services are checked separately by scripts/check_links.mjs."""
import datetime, functools, http.server, json, os, pathlib, sys, threading
from zoneinfo import ZoneInfo
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = ROOT / "tests" / "out"; OUT.mkdir(exist_ok=True); N = str(ROOT / "node_modules") + "/"
NOW = datetime.datetime(2027, 2, 8, 10, 5, tzinfo=ZoneInfo("America/New_York")); MS = int(NOW.timestamp() * 1000)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve():
    """The app at the same sub-path as GitHub Pages: /jhu-sustainability-app/"""
    class H(Quiet):
        def translate_path(self, p):
            q = p.split("?")[0].split("#")[0]
            return str(ROOT / q[len("/jhu-sustainability-app/"):]) if q.startswith("/jhu-sustainability-app/") else str(ROOT / "tests" / "missing")
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://localhost:{s.server_address[1]}/jhu-sustainability-app/"

def launch(p, name):
    if name == "chromium":
        path = os.environ.get("CHROME") or next((c for c in ("/usr/bin/google-chrome", "/usr/bin/chromium") if os.path.exists(c)), None)
        return p.chromium.launch(executable_path=path) if path else p.chromium.launch()
    return getattr(p, name).launch()

class Tally:
    def __init__(self, name): self.name, self.ok, self.bad = name, 0, []
    def __call__(self, n, cond, extra=""):
        if cond: self.ok += 1
        else: self.bad.append(n); print("FAIL", n, "|", str(extra)[:400], flush=True)
        return cond
    def done(self):
        print(f"{self.name}: {self.ok} passed, {len(self.bad)} failed", flush=True); (OUT / (self.name.replace(" ", "-") + ".json")).write_text(json.dumps({"passed": self.ok, "failed": self.bad})); sys.exit(1 if self.bad else 0)

def mk(now_ms):
    def dt(m): return f"/Date({int(now_ms+m*60000)})/"
    arr=[{"RouteId":26,"RouteStopId":i,"StopDescription":n+" (12)","Color":"#1D64B8","Times":[{"EstimateTime":dt(a),"IsArriving":a<1},{"EstimateTime":dt(a+20)}]} for i,n,a in((157,"Charles Comons",4),(158,"Interfaith Center",6),(159,"Barnes & Noble",0.2),(160,"Penn Station",14))]
    rts=[{"RouteID":26,"MapLineColor":"#1D64B8","EncodedPolyline":"_ulrFdaptMcB?","Stops":[{"AddressID":i,"RouteStopID":157+i,"Description":n,"Latitude":39.3286+i*.001,"Longitude":-76.6172} for i,n in enumerate(["Charles Comons","Interfaith Center","Barnes & Noble"])]}]
    veh=[{"RouteID":26,"IsOnRoute":True,"Latitude":39.3295,"Longitude":-76.6180,"Name":"12"}]
    d0=datetime.datetime.fromtimestamp(now_ms/1000).replace(hour=0,minute=0,second=0)
    hrs=[(d0+datetime.timedelta(hours=k)).strftime("%Y-%m-%dT%H:00") for k in range(48)]
    wx={"current":{"temperature_2m":38,"apparent_temperature":33,"weather_code":61,"uv_index":1,"wind_speed_10m":6,"relative_humidity_2m":60,"is_day":1},"hourly":{"time":hrs,"temperature_2m":[36]*48,"precipitation_probability":[70]*48,"weather_code":[61]*48},"daily":{"temperature_2m_max":[41,40],"temperature_2m_min":[30,31],"sunrise":[hrs[7]]*2,"sunset":[hrs[17]]*2,"time":[hrs[0][:10]]*2}}
    aq={"current":{"us_aqi":42,"pm2_5":7,"ozone":40},"hourly":{"time":hrs,"us_aqi":[42]*48}}
    iso=lambda h:(datetime.datetime.fromtimestamp(now_ms/1000,datetime.timezone.utc)+datetime.timedelta(hours=h)).strftime("%Y-%m-%dT%H:%M:00.000Z")
    ev={"built":iso(-1),"events":[{"t":"Free pizza study night","s":iso(3),"e":iso(5),"h":"Data Science Club","ty":"Social","p":"Levering Hall","f":True,"u":"https://jhu.campusgroups.com/rsvp?id=1"},{"t":"Career workshop: resumes","s":iso(5),"e":iso(6),"h":"Life Design Lab","ty":"Workshop","u":"https://jhu.campusgroups.com/rsvp?id=2"},{"t":"Volleyball open play","s":iso(28),"e":iso(30),"h":"Rec","ty":"Athletic/Sport","u":"https://jhu.campusgroups.com/rsvp?id=3"}]}
    CO={"access-control-allow-origin":"*"}
    state={"push":[],"fb":[]}
    def h(r):
        u=r.request.url
        J=lambda o:r.fulfill(status=200,headers=CO,content_type="application/json",body=json.dumps(o))
        if "localhost" in u:
            if "campus_events.json" in u: return J(ev)
            return r.continue_()
        if "GetStopArrivalTimes" in u: return J(arr)
        if "GetMapVehiclePoints" in u: return J(veh)
        if "GetRoutesForMap" in u: return J(rts)
        if "air-quality" in u: return J(aq)
        if "open-meteo" in u: return J(wx)
        if "pdf.min.js" in u: return r.fulfill(path=N+"pdfjs-dist/build/pdf.min.js",content_type="text/javascript")
        if "pdf.worker.min.js" in u: return r.fulfill(path=N+"pdfjs-dist/build/pdf.worker.min.js",content_type="text/javascript",headers=CO)
        if "formsubmit" in u: state["fb"].append(r.request.post_data); return J({"success":"true"})
        if "/api/health" in u: return J({"push":False})
        if "/api/ics" in u: return r.fulfill(status=200,headers=CO,body="BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:event-assignment-9\r\nDTSTART:20270210T045900Z\r\nSUMMARY:Homework 3 [EN.553.613.01.SP27 Applied Stats]\r\nURL:https://canvas.jhu.edu/x\r\nEND:VEVENT\r\nEND:VCALENDAR")
        if "commons.wikimedia" in u: return r.fulfill(path=str(ROOT/"campus/photos/gilman-1600.webp"),content_type="image/webp")
        if "tile.openstreetmap" in u: return r.fulfill(status=200,content_type="image/svg+xml",body='<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#dfe6e0" stroke="#bbb"/></svg>')
        return r.abort()
    return h,state
