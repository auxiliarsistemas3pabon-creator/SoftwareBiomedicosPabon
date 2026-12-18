"""Latencia y carga HTTP contra el servidor real (solo endpoints sin sesion)."""
import json
import statistics
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

BASE = "http://127.0.0.1:8010"
TARGETS = [
    ("GET /api/v1/health/ (BD + Redis)", "GET", "/api/v1/health/", None),
    ("GET /api/v1/users/me/ sin sesion (401)", "GET", "/api/v1/users/me/", None),
    ("POST login usuario inexistente (401)", "POST", "/api/v1/auth/token/cookie/",
     json.dumps({"username": "no_existe_zz", "password": "x"}).encode()),
]


def hit(args):
    method, path, body = args
    req = urllib.request.Request(BASE + path, data=body, method=method,
                                 headers={"Content-Type": "application/json"} if body else {})
    t = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            code = r.status
            r.read()
    except urllib.error.HTTPError as e:
        code = e.code
        e.read()
    except Exception:
        code = 0
    return (time.perf_counter() - t) * 1000, code


def pct(v, p):
    v = sorted(v)
    return v[min(len(v) - 1, int(len(v) * p))]


out = []
for label, method, path, body in TARGETS:
    for conc, total in ((1, 40), (10, 200), (25, 300)):
        # el limitador de peticiones (throttle) responde 429: se cuenta aparte
        t0 = time.perf_counter()
        with ThreadPoolExecutor(conc) as ex:
            res = list(ex.map(hit, [(method, path, body)] * total))
        dur = time.perf_counter() - t0
        ms = [r[0] for r in res]
        codes = {}
        for _, c in res:
            codes[c] = codes.get(c, 0) + 1
        row = {
            "endpoint": label, "concurrencia": conc, "peticiones": total,
            "p50": round(statistics.median(ms), 1), "p95": round(pct(ms, 0.95), 1),
            "max": round(max(ms), 1), "rps": round(total / dur, 1), "codigos": codes,
        }
        out.append(row)
        print(row)
        sys.stdout.flush()
json.dump(out, open(sys.argv[1], "w"), indent=1)
