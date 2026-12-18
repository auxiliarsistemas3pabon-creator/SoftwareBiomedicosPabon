"""Escala: 20.000 equipos. Mide lista/busqueda/orden sin y con indices."""
import json
import os
import statistics
import time

import pytest
from django.db import connection
from django.urls import reverse
from rest_framework.test import APIClient

from equipment.models import Equipment
from equipment.tests.factories import EquipmentFactory
from users.tests.factories import AdminFactory

pytestmark = pytest.mark.django_db

N = int(os.getenv("BENCH_N", "20000"))
OUT = os.getenv("BENCH_OUT", "bench_scale.json")
CASES = [
    ("lista (orden por nombre)", {}),
    ("busqueda 'equipo 19'", {"search": "equipo 19"}),
    ("busqueda por serie 'EQ-1999'", {"search": "EQ-1999"}),
    ("orden -created_at", {"ordering": "-created_at"}),
    ("filtro status=ACTIVE", {"status": "ACTIVE"}),
    ("pagina 500", {"page": 500}),
]


def measure(c, url, params, n=9):
    c.get(url, params)
    ts = []
    for _ in range(n):
        t = time.perf_counter()
        r = c.get(url, params)
        ts.append((time.perf_counter() - t) * 1000)
    assert r.status_code == 200, r.content[:200]
    ts.sort()
    return round(statistics.median(ts), 1), round(ts[-1], 1)


def test_scale():
    base = EquipmentFactory()
    objs = [
        Equipment(
            name=f"Equipo {i}", asset_tag=f"EQ-{i:06d}", serial=f"S{i}",
            equipment_model=base.equipment_model, branch=base.branch,
            status="ACTIVE",
        )
        for i in range(N)
    ]
    Equipment.objects.bulk_create(objs, batch_size=2000)
    with connection.cursor() as cur:
        cur.execute("ANALYZE equipment_equipment")
    c = APIClient()
    c.force_authenticate(AdminFactory())
    url = reverse("equipment:equipment-list")
    result = {"n": N, "antes": {}, "despues": {}}
    for label, params in CASES:
        result["antes"][label] = measure(c, url, params)

    with connection.cursor() as cur:
        cur.execute("SET CONSTRAINTS ALL IMMEDIATE")
        cur.execute("CREATE EXTENSION IF NOT EXISTS pg_trgm")
        cur.execute("CREATE INDEX IF NOT EXISTS bench_eq_name ON equipment_equipment (name)")
        cur.execute("CREATE INDEX IF NOT EXISTS bench_eq_created ON equipment_equipment (created_at)")
        cur.execute("CREATE INDEX IF NOT EXISTS bench_eq_name_trgm ON equipment_equipment USING gin (name gin_trgm_ops)")
        cur.execute("CREATE INDEX IF NOT EXISTS bench_eq_tag_trgm ON equipment_equipment USING gin (asset_tag gin_trgm_ops)")
        cur.execute("ANALYZE equipment_equipment")
    for label, params in CASES:
        result["despues"][label] = measure(c, url, params)
    json.dump(result, open(OUT, "w"), indent=1)
    for label, _ in CASES:
        print(label, result["antes"][label], "->", result["despues"][label])
