"""Daily open-data refresh for Green Jay (runs in GitHub Actions).

1. JHU building names, outlines and centers from OpenStreetMap (Overpass API)
2. Maryland BEPS covered buildings near JHU campuses (opendata.maryland.gov, dataset b6vg-xryq)
3. Sustainability news from JHU feeds

Each step is independent: if one source is down, the previous file is kept.
"""
import json, re, sys, time, datetime as dt, urllib.request, urllib.parse
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
UA = {"User-Agent": "GreenJay/1.0 (student sustainability app; github.com/sahiljangra12/jhu-sustainability-app)"}
NOW = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")

CAMPUS_BOXES = {  # south, west, north, east
    "Homewood": (39.3235, -76.6265, 39.3375, -76.6115),
    "East Baltimore": (39.2925, -76.5995, 39.3015, -76.5865),
    "Peabody": (39.2955, -76.6178, 39.2992, -76.6132),
}


def http(url, data=None, timeout=90):
    req = urllib.request.Request(url, data=data, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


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
    path.write_text(json.dumps({"updated": NOW,
        "source": "Building names from the Green Jay seed list; outlines, centers and extra JHU buildings from OpenStreetMap contributors (ODbL)",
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
    path.write_text(json.dumps({"updated": NOW, "total_in_maryland": len(gj["features"]),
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
        k = i["url"] if "/tags/" not in i["url"] else i["title"]
        if k in seen:
            continue
        seen.add(k)
        merged.append(i)
    path.write_text(json.dumps({"updated": NOW, "items": merged[:14]}, indent=1))
    return True


if __name__ == "__main__":
    ok = {}
    for name, fn in (("buildings", fetch_buildings), ("covered", fetch_covered), ("news", fetch_news)):
        try:
            ok[name] = fn()
        except Exception as e:
            print(name, "error", e)
            ok[name] = False
        time.sleep(2)
    print(json.dumps(ok))
    sys.exit(0)
