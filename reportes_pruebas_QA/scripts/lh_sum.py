import json
import sys

for path in sys.argv[1:]:
    d = json.load(open(path, encoding="utf-8"))
    print("=" * 80)
    print(path.split("/")[-1].split("\\")[-1], "|", d["finalDisplayedUrl"], "|", d["configSettings"]["formFactor"])
    for k, c in d["categories"].items():
        print(f"  {c['title']:<16}: {round((c['score'] or 0) * 100)}")
    a = d["audits"]
    for k in ("first-contentful-paint", "largest-contentful-paint", "total-blocking-time",
              "cumulative-layout-shift", "speed-index", "interactive", "server-response-time"):
        if k in a:
            print(f"  {a[k]['title']:<34}: {a[k]['displayValue']}")
    tw = a.get("total-byte-weight", {}).get("displayValue")
    print("  Peso total:", tw)
    print("  -- Accesibilidad: auditorias fallidas")
    for ref in d["categories"]["accessibility"]["auditRefs"]:
        au = a[ref["id"]]
        if au["score"] is not None and au["score"] < 1 and au["scoreDisplayMode"] != "manual":
            items = au.get("details", {}).get("items", [])
            print(f"   [{ref['id']}] {au['title']} ({len(items)} elementos)")
            for it in items[:4]:
                n = it.get("node", {})
                print("       -", (n.get("snippet") or n.get("selector") or "")[:110].replace("\n", " "))
    print("  -- Oportunidades de rendimiento")
    for k, au in a.items():
        if au.get("details", {}).get("type") == "opportunity" and (au.get("numericValue") or 0) > 0:
            print(f"   {au['title']}: {au.get('displayValue', '')}")
    print("  -- Otras auditorias fallidas (rendimiento/buenas practicas/SEO)")
    for cat in ("performance", "best-practices", "seo"):
        for ref in d["categories"][cat]["auditRefs"]:
            au = a[ref["id"]]
            if au["score"] is not None and au["score"] < 0.9 and ref.get("weight", 0) > 0 and au["scoreDisplayMode"] in ("binary", "numeric"):
                print(f"   ({cat}) {au['title']} -> {au.get('displayValue', '')}")
