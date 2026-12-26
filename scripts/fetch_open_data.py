"""Daily open-data refresh for Green Jays (runs in GitHub Actions).

1. JHU building names, outlines and centers from OpenStreetMap (Overpass API)
2. Maryland BEPS covered buildings near JHU campuses (opendata.maryland.gov, dataset b6vg-xryq)
3. Sustainability news from JHU feeds
4. Upcoming events from the JHU Office of Climate & Sustainability calendar (iCal), with each event's registration link
5. Green places around each campus from OpenStreetMap: bins, recycling, water refill, bike parking and repair,
   EV charging, community fridges, farmers markets, community gardens, reuse spots and bus stops,
   plus JHU's official food-scrap drop-offs

Each step is independent: if one source is down, the previous file is kept.
"""
import json, os, re, sys, time, datetime as dt, urllib.error, urllib.request, urllib.parse
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
UA = {"User-Agent": "GreenJays/1.0 (student sustainability app; github.com/sahiljangra12/jhu-sustainability-app)"}
NOW = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")

CAMPUS_BOXES = {  # south, west, north, east
    "Homewood": (39.3235, -76.6265, 39.3375, -76.6115),
    "East Baltimore": (39.2925, -76.5995, 39.3015, -76.5865),
    "Peabody": (39.2955, -76.6178, 39.2992, -76.6132),
}


# Johns Hopkins sites refuse GitHub's servers, so events and news can also come from pages a
# real browser saved: `--cache grab.json` (made by scripts/browser_grab.js). {url: text}
CACHE = {}


def http(url, data=None, timeout=90):
    if CACHE:
        if url in CACHE:
            return CACHE[url].encode("utf-8")
        if "jhu.edu" in url:
            raise OSError("not in browser cache: " + url)
    req = urllib.request.Request(url, data=data, headers=UA)
    for go in range(3):  # two retries, 5 then 20 seconds apart; a 4xx answer is final
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code < 500 and e.code != 429 or go == 2:
                raise
        except OSError:
            if go == 2:
                raise
        time.sleep((5, 20)[go])


def write(path, text):
    """Write to a temporary file, then swap, so a crash never leaves half a file."""
    tmp = path.with_suffix(".tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, path)


def norm(s):
    s = (s or "").lower().replace("&", "and")
    s = re.sub(r"\b(the|building|bldg)\b", " ", s)
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def slug(s):
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s.lower())).strip("-")


def campus_of(lat, lon):
    for name, (s, w, n, e) in CAMPUS_BOXES.items():
        if s <= lat <= n and w <= lon <= e:
            return name
    return None


def kind_of(tags):
    b = tags.get("building", "")
    if b in ("dormitory", "residential", "apartments") or tags.get("residential") == "university":
        return "residence"
    if tags.get("amenity") == "library" or b == "library":
        return "student life"
    if b in ("university", "college", "school") or tags.get("amenity") == "university":
        return "academic"
    if tags.get("leisure") in ("sports_centre", "fitness_centre") or b in ("sports_centre", "sports_hall"):
        return "student life"
    if re.search(r"\b(hall|building|lab|laboratory|center|centre|institute|pavilion)\b", tags.get("name", ""), re.I):
        return "academic"
    return "other"


# ---------------------------------------------------------------- 1. OpenStreetMap
def fetch_buildings():
    path = DATA / "buildings.json"
    current = json.loads(path.read_text())
    seed = current["buildings"]
    boxes = "".join(
        f'way["building"]["name"]({s},{w},{n},{e});' for (s, w, n, e) in CAMPUS_BOXES.values()
    )
    q = f"[out:json][timeout:90];({boxes});out tags geom;"
    raw = None
    mirrors = ("https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter",
               "https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass.kumi.systems/api/interpreter")
    for attempt in range(3):
        for ep in mirrors:
            try:
                raw = json.loads(http(ep, urllib.parse.urlencode({"data": q}).encode()))
                print("overpass ok", ep)
                break
            except Exception as e:
                print("overpass failed", ep, e)
        if raw:
            break
        time.sleep(20)
    if not raw:
        return False

    osm = []
    for el in raw.get("elements", []):
        g = el.get("geometry") or []
        if len(g) < 3:
            continue
        lat = sum(p["lat"] for p in g) / len(g)
        lon = sum(p["lon"] for p in g) / len(g)
        tags = el.get("tags", {})
        if tags.get("tourism") == "hotel" or tags.get("building") in ("parking", "garage", "garages") or tags.get("amenity") == "parking" or re.search(r"garage|parking|auto shop", tags.get("name", ""), re.I):
            continue
        osm.append({
            "osm": el["id"], "name": tags.get("name"), "tags": tags, "lat": round(lat, 6), "lon": round(lon, 6),
            "poly": [[round(p["lat"], 6), round(p["lon"], 6)] for p in g][:: max(1, len(g) // 60)],
            "jhu": "hopkins" in (tags.get("operator", "") + tags.get("owner", "") + tags.get("name", "")).lower()
                   or (campus_of(lat, lon) == "Homewood" and tags.get("building") in ("university", "college", "dormitory")),
        })
    by_name = {}
    for o in osm:
        by_name.setdefault(norm(o["name"]), o)

    out, used = [], set()
    for b in seed:
        o = by_name.get(norm(b["name"]))
        if not o:  # loose match: every word of the seed name appears in an OSM name
            words = norm(b["name"]).split()
            o = next((x for x in osm if words and all(w in norm(x["name"]).split() for w in words)), None)
        if o:
            used.add(o["osm"])
            b = {**b, "lat": o["lat"], "lon": o["lon"], "poly": o["poly"], "osm": o["osm"],
                 "levels": o["tags"].get("building:levels"), "start": o["tags"].get("start_date"),
                 "address": " ".join(x for x in (o["tags"].get("addr:housenumber"), o["tags"].get("addr:street")) if x) or None}
        out.append(b)
    # add other named JHU buildings found inside the university areas
    known = {norm(b["name"]) for b in out}
    for o in osm:
        if o["osm"] in used or not o["jhu"] or norm(o["name"]) in known:
            continue
        camp = campus_of(o["lat"], o["lon"])
        if not camp:
            continue
        known.add(norm(o["name"]))
        out.append({"id": slug(o["name"]), "name": o["name"], "campus": camp, "type": kind_of(o["tags"]),
                    "lat": o["lat"], "lon": o["lon"], "poly": o["poly"], "osm": o["osm"],
                    "levels": o["tags"].get("building:levels"), "start": o["tags"].get("start_date"),
                    "address": " ".join(x for x in (o["tags"].get("addr:housenumber"), o["tags"].get("addr:street")) if x) or None})
    write(path, json.dumps({"updated": NOW,
        "source": "Building names from the Green Jays seed list; outlines, centers and extra JHU buildings from OpenStreetMap contributors (ODbL)",
        "buildings": out}, indent=1))
    print("buildings:", len(out), "with coordinates:", sum(1 for b in out if b.get("lat")))
    return True


# ---------------------------------------------------------------- 2. Maryland BEPS covered buildings
def centroid(geom):
    t, c = geom.get("type"), geom.get("coordinates")
    pts = []
    def walk(x):
        if isinstance(x, (list, tuple)) and x and isinstance(x[0], (int, float)):
            pts.append(x)
        elif isinstance(x, (list, tuple)):
            for y in x:
                walk(y)
    walk(c)
    if not pts:
        return None
    return sum(p[1] for p in pts) / len(pts), sum(p[0] for p in pts) / len(pts)


def fetch_covered():
    path = DATA / "covered_buildings.json"
    urls = [
        "https://opendata.maryland.gov/api/v3/views/b6vg-xryq/query.geojson?accessType=DOWNLOAD",
        "https://opendata.maryland.gov/resource/b6vg-xryq.geojson?$limit=200000",
    ]
    gj = None
    for u in urls:
        try:
            gj = json.loads(http(u, timeout=180))
            if gj.get("features"):
                break
        except Exception as e:
            print("covered buildings failed", u, e)
    if not gj or not gj.get("features"):
        return False
    keep = []
    for f in gj["features"]:
        cen = centroid(f.get("geometry") or {})
        if not cen:
            continue
        camp = campus_of(*cen)
        if not camp:
            continue
        props = {k: v for k, v in (f.get("properties") or {}).items() if v not in (None, "") and not k.startswith(":")}
        keep.append({"campus": camp, "lat": round(cen[0], 6), "lon": round(cen[1], 6), "properties": props})
    write(path, json.dumps({"updated": NOW, "total_in_maryland": len(gj["features"]),
        "source": "Maryland Department of the Environment, Building Energy Performance Standards covered buildings (opendata.maryland.gov, b6vg-xryq). Buildings near JHU campuses only; ownership is not stated in the data.",
        "buildings": keep}, indent=1))
    print("covered buildings near campuses:", len(keep))
    return True


# ---------------------------------------------------------------- 3. News
KEYWORDS = re.compile(r"sustainab|climate|emission|energy|solar|electric bus|recycl|compost|waste|green|carbon|environment", re.I)


def parse_feed(xml, source):
    items = []
    root = ET.fromstring(xml)
    for it in root.iter("item"):
        title = (it.findtext("title") or "").strip()
        link = (it.findtext("link") or "").strip()
        date = (it.findtext("pubDate") or "").strip()
        try:
            date = dt.datetime.strptime(date[:25], "%a, %d %b %Y %H:%M:%S").strftime("%Y-%m-%d")
        except Exception:
            date = date[:10]
        if title and link.startswith("https://"):
            items.append({"title": title, "date": date, "url": link, "source": source})
    return items


def fetch_news():
    path = DATA / "news.json"
    current = json.loads(path.read_text())
    found = []
    # 1) The Office of Climate & Sustainability news page (curated JHU sustainability stories)
    try:
        page = http("https://sustainability.jhu.edu/news/", timeout=60).decode("utf-8", "replace")
        for block in page.split('class="news_list_item"')[1:]:
            t = re.search(r'news_list_item_title_link_label">(.*?)</span>', block, re.S)
            u = re.search(r'class="news_list_item_title_link_label"', block) and re.search(r'<a href="([^"]+)"[^>]*class="\s*news_list_item_title_link', block, re.S)
            u = u or re.search(r'href="(https?://[^"]+)"', block)
            d = re.search(r"Published:\s*([A-Z][a-z]+ \d{1,2}, \d{4})", re.sub(r"<[^>]+>", " ", block))
            b = re.search(r"- by\s*(.*?)\s*Categories", re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", block)))
            if t and u and d:
                found.append({"title": unesc(re.sub(r"<[^>]+>", "", t.group(1))).replace("&#8217;", "'"),
                              "date": dt.datetime.strptime(d.group(1), "%B %d, %Y").date().isoformat(),
                              "url": u.group(1), "source": (b.group(1).strip() if b else "JHU")})
        print("office news", len(found))
    except Exception as e:
        print("office news failed", e)
    feeds = [
        ("https://sustainability.jhu.edu/feed/", "JHU Sustainability", False),
        ("https://hub.jhu.edu/tags/sustainability/feed/", "JHU Hub", False),
        ("https://hub.jhu.edu/feed/", "JHU Hub", True),
    ]
    for url, src, filt in feeds:
        try:
            items = parse_feed(http(url), src)
            if filt:
                items = [i for i in items if KEYWORDS.search(i["title"])]
            print("feed", url, len(items))
            found += items
        except Exception as e:
            print("feed failed", url, e)
    if not found:
        return False
    seen, merged = set(), []
    for i in sorted(found + current["items"], key=lambda x: x.get("date", ""), reverse=True):
        if "/tags/" in i["url"]:
            continue
        k = i["url"]
        if k in seen:
            continue
        seen.add(k)
        merged.append(i)
    write(path, json.dumps({"updated": NOW, "items": merged[:14]}, indent=1, ensure_ascii=False))
    return True


def ics_time(v):
    v = v.strip()
    if "T" in v:
        return f"{v[:4]}-{v[4:6]}-{v[6:8]}T{v[9:11]}:{v[11:13]}"
    return f"{v[:4]}-{v[4:6]}-{v[6:8]}"


def unesc(v):
    return v.replace("\\,", ",").replace("\\;", ";").replace("\\n", " ").replace("\\\\", "\\").replace("&amp;", "&").strip()


def fetch_events():
    path = DATA / "events.json"
    raw = http("https://sustainability.jhu.edu/events/list/?ical=1", timeout=60).decode("utf-8", "replace")
    raw = re.sub(r"\r?\n[ \t]", "", raw)
    old = {}
    if path.exists():
        old = {e["url"]: e for e in json.loads(path.read_text()).get("events", [])}
    today = dt.date.today().isoformat()
    events = []
    for block in raw.split("BEGIN:VEVENT")[1:]:
        def g(key):
            m = re.search(r"\n" + key + r"[^:\n]*:([^\r\n]*)", block)
            return unesc(m.group(1)) if m else ""
        url = g("URL")
        start, end = g("DTSTART"), g("DTEND")
        if not url or not start:
            continue
        e = {"title": g("SUMMARY"), "start": ics_time(start), "end": ics_time(end or start), "all_day": "T" not in start,
             "where": ", ".join(g("LOCATION").split(", ")[:2]) or "See event page", "category": g("CATEGORIES") or "Event",
             "url": url, "register": old.get(url, {}).get("register", "")}
        if e["end"][:10] < today:
            continue
        if not e["register"]:  # the event page's Register button
            try:
                page = http(url, timeout=30).decode("utf-8", "replace")
                m = re.search(r'<a[^>]+href="([^"]+)"[^>]*>\s*Register\s*</a>', page, re.I)
                e["register"] = m.group(1) if m else ""
                time.sleep(1)
            except Exception as ex:
                print("event page failed", url, ex)
        events.append(e)
    if not events:
        return False
    events.sort(key=lambda e: e["start"])
    write(path, json.dumps({"source": "JHU Office of Climate & Sustainability calendar", "source_url": "https://sustainability.jhu.edu/events/",
                                "updated": NOW, "events": events}, indent=1, ensure_ascii=False))
    print("events:", len(events))
    return True


OVERPASS = ("https://overpass-api.de/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
            "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter")
PLACE_BOXES = {  # south, west, north, east (a little wider than the campus boxes, to catch nearby spots)
    "Homewood": (39.3215, -76.6290, 39.3395, -76.6090),
    "East Baltimore": (39.2910, -76.6010, 39.3030, -76.5850),
    "Peabody": (39.2940, -76.6195, 39.3005, -76.6115),
}
PLACE_KEEP = ["name", "operator", "brand", "waste", "capacity", "fee", "access", "opening_hours", "website", "bottle",
              "covered", "level", "location", "network", "route_ref", "shelter", "addr:street", "addr:housenumber",
              "service:bicycle:pump", "note"]
# Official JHU locations that OpenStreetMap doesn't have. Sources in each entry.
CURATED = [
    {"cat": "compost", "lat": 39.33125, "lon": -76.62070, "campus": "Homewood",
     "tags": {"name": "JHU food scrap drop-off (Mudd/Levi lot)", "opening_hours": "24/7",
              "note": "Behind Mudd Hall, off Bowman Drive. Open to JHU affiliates and Baltimore residents. Position approximate.",
              "website": "https://sustainability.jhu.edu/engage/live-sustainably/recycle-properly"}, "src": "JHU"},
    {"cat": "compost", "lat": 39.29579, "lon": -76.59641, "campus": "East Baltimore",
     "tags": {"name": "JHU food scrap drop-off (CRB II)", "opening_hours": "24/7",
              "note": "In front of the Koch Cancer Research Building (CRB II), Orleans Street. Open to JHU affiliates and Baltimore residents.",
              "website": "https://sustainability.jhu.edu/engage/live-sustainably/recycle-properly"}, "src": "JHU"},
]


def place_cat(t):
    a = t.get("amenity", "")
    if a == "recycling" or (a in ("waste_basket", "waste_disposal") and "recycl" in t.get("waste", "")):
        return "recycle"
    if a in ("waste_basket", "waste_disposal"):
        return "bin"
    if a in ("drinking_water", "water_point") or t.get("refill") == "yes" or t.get("drinking_water:refill") == "yes":
        return "water"
    if a == "bicycle_parking":
        return "bikepark"
    if a in ("bicycle_repair_station", "compressed_air") or t.get("shop") == "bicycle":
        return "bikefix"
    if a == "charging_station":
        return "ev"
    if a == "food_sharing":
        return "fridge"
    if a == "marketplace":
        return "market"
    if a in ("public_bookcase", "give_box") or t.get("shop") in ("second_hand", "charity"):
        return "reuse"
    if t.get("leisure") == "garden" and (t.get("garden:type") in ("community", "public") or "community" in t.get("name", "").lower()):
        return "garden"
    if t.get("highway") == "bus_stop":
        return "bus"
    return None


def osm_elements(box):
    """Overpass first (small answers); if every Overpass server is down, read the OSM map API in tiles."""
    s, w, n, e = box
    b = f"{s},{w},{n},{e}"
    q = f"""[out:json][timeout:90];(
node["amenity"~"^(waste_basket|recycling|waste_disposal|drinking_water|water_point|bicycle_parking|bicycle_repair_station|charging_station|compressed_air|marketplace|public_bookcase|give_box|food_sharing)$"]({b});
way["amenity"~"^(recycling|bicycle_parking|charging_station|marketplace)$"]({b});
node["refill"="yes"]({b});node["drinking_water:refill"="yes"]({b});
node["leisure"="garden"]({b});way["leisure"="garden"]({b});
node["shop"~"^(second_hand|charity|bicycle)$"]({b});way["shop"~"^(second_hand|charity|bicycle)$"]({b});
node["highway"="bus_stop"]({b}););out center tags;"""
    for url in OVERPASS:
        try:
            j = json.loads(http(url, data=urllib.parse.urlencode({"data": q}).encode(), timeout=120))
            out = []
            for el in j.get("elements", []):
                c = el.get("center", el)
                if "lat" in c:
                    out.append((el["type"][0] + str(el["id"]), c["lat"], c["lon"], el.get("tags", {})))
            return out
        except Exception as ex:
            print("overpass failed", url, ex)
            time.sleep(3)
    out, seen = [], set()
    for i in range(2):
        for k in range(2):
            x0, x1 = w + (e - w) * i / 2, w + (e - w) * (i + 1) / 2
            y0, y1 = s + (n - s) * k / 2, s + (n - s) * (k + 1) / 2
            d = json.loads(http(f"https://api.openstreetmap.org/api/0.6/map.json?bbox={x0},{y0},{x1},{y1}", timeout=120))
            nodes = {el["id"]: el for el in d["elements"] if el["type"] == "node"}
            for el in d["elements"]:
                t = el.get("tags") or {}
                if not place_cat(t):
                    continue
                key = el["type"][0] + str(el["id"])
                if key in seen:
                    continue
                if el["type"] == "node":
                    lat, lon = el["lat"], el["lon"]
                elif el["type"] == "way":
                    ps = [nodes[x] for x in el.get("nodes", []) if x in nodes]
                    if not ps:
                        continue
                    lat, lon = sum(p["lat"] for p in ps) / len(ps), sum(p["lon"] for p in ps) / len(ps)
                else:
                    continue
                seen.add(key)
                out.append((key, lat, lon, t))
            time.sleep(2)
    return out


def fetch_places():
    rows = []
    for campus, box in PLACE_BOXES.items():
        els = osm_elements(box)
        for key, lat, lon, t in els:
            c = place_cat(t)
            if not c:
                continue
            tags = {k: t[k] for k in PLACE_KEEP if t.get(k)}
            if c == "market" and "32nd street" in t.get("name", "").lower():
                c, tags["note"] = "compost", "Saturday farmers market. Baltimore City collects food scraps here on market days; check the City's list of accepted items."
            rows.append({"cat": c, "lat": round(lat, 6), "lon": round(lon, 6), "id": key, "campus": campus, "tags": tags, "src": "OSM"})
        print("places", campus, len(els))
        time.sleep(2)
    if len(rows) < 50:
        return False
    seen, uniq = set(), []
    for r in rows:
        if r["id"] in seen:
            continue
        seen.add(r["id"])
        uniq.append(r)
    for c in CURATED:
        uniq.append({**c, "id": "jhu-" + slug(c["tags"]["name"])})
    counts = {}
    for r in uniq:
        counts[r["cat"]] = counts.get(r["cat"], 0) + 1
    write((DATA / "places.json"), json.dumps({"updated": NOW, "source": "OpenStreetMap contributors (ODbL) and JHU Office of Climate & Sustainability",
                                                  "counts": counts, "places": uniq}, separators=(",", ":"), ensure_ascii=False))
    print("places total", len(uniq), counts)
    return True


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", help="JSON {url: text} saved by scripts/browser_grab.js")
    ap.add_argument("--only", help="comma list: buildings,covered,news,events,places")
    a = ap.parse_args()
    if a.cache:
        CACHE.update(json.loads(Path(a.cache).read_text()))
    want = set(a.only.split(",")) if a.only else None
    ok = {}
    for name, fn in (("buildings", fetch_buildings), ("covered", fetch_covered), ("news", fetch_news), ("events", fetch_events), ("places", fetch_places)):
        if want and name not in want:
            continue
        try:
            ok[name] = fn()
        except Exception as e:
            print(name, "error", e)
            ok[name] = False
        time.sleep(2)
    print(json.dumps(ok))
    sys.exit(0)
