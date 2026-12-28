"""Lighthouse on the main pages (mobile settings: slow 4G, 4x slower processor) and size budgets.
Usage: python tests/perf.py   Lab measurements on this machine, not field data."""
import gzip, json, os, subprocess, sys
from support import OUT, ROOT, Tally
import functools, http.server, threading
T = Tally("performance budgets")
class Z(http.server.SimpleHTTPRequestHandler):  # GitHub Pages compresses text, so this server does too
    def log_message(self, *a): pass
    def do_GET(self):
        q = self.path.split("?")[0]; f = ROOT / (q[len("/jhu-sustainability-app/"):] or "index.html") if q.startswith("/jhu-sustainability-app/") else ROOT / "none"
        if not f.is_file(): self.send_response(404); self.end_headers(); return
        d = f.read_bytes(); t = self.guess_type(str(f)); z = f.suffix in (".html", ".js", ".css", ".json", ".svg", ".webmanifest"); d = gzip.compress(d, 6) if z else d; self.send_response(200); self.send_header("Content-Type", t + ("; charset=utf-8" if z else "")); self.send_header("Cache-Control", "max-age=600"); self.send_header("Content-Length", str(len(d)))
        if z: self.send_header("Content-Encoding", "gzip")
        self.end_headers(); self.wfile.write(d)
s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Z); threading.Thread(target=s.serve_forever, daemon=True).start(); B = f"http://localhost:{s.server_address[1]}/jhu-sustainability-app/"; rows = {}
for h in ("", "#tracker", "#guide", "#lab", "#insights", "#living", "#review", "#pilot"):
    o = OUT / "lh.json"; o.unlink(missing_ok=True); subprocess.run(["npx", "lighthouse", B + h, "--quiet", "--output=json", f"--output-path={o}", "--chrome-flags=--headless=new --no-sandbox"], cwd=ROOT, env={**os.environ, "CHROME_PATH": os.environ.get("CHROME", "/usr/bin/google-chrome")}, capture_output=True, timeout=240)
    if not o.exists(): T((h or "home") + " measured", False, "Lighthouse did not finish"); continue
    r = json.loads(o.read_text()); c = {k: round((v["score"] or 0) * 100) for k, v in r["categories"].items()}; a = r["audits"]; g = lambda k: round(a[k].get("numericValue") or 0, 3); rows[h or "home"] = {**c, "LCP_ms": g("largest-contentful-paint"), "CLS": g("cumulative-layout-shift"), "TBT_ms": g("total-blocking-time"), "FCP_ms": g("first-contentful-paint"), "KB": round(g("total-byte-weight") / 1024), "failed": [k for k, v in a.items() if v.get("score") == 0 and v.get("scoreDisplayMode") == "binary"]}; print(h or "home", rows[h or "home"], flush=True)
    T((h or "home") + ": accessibility 95 or more", c.get("accessibility", 0) >= 95, c); T((h or "home") + ": layout does not jump", g("cumulative-layout-shift") <= .1, g("cumulative-layout-shift"))
first = ["index.html", "css/app.css", "css/theme.css", "js/boot.js", "js/config.js", "js/data.js", "js/app.js", "js/shell.js"]; kb = sum(len(gzip.compress((ROOT / f).read_bytes(), 6)) for f in first) / 1024; T("first load code under 260 KB compressed", kb < 260, kb); print(f"first load code: {kb:.0f} KB compressed"); (OUT / "lighthouse.json").write_text(json.dumps({"code_kb": round(kb), "pages": rows}, indent=1)); T.done()
