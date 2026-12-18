"""Latencia (ms) y numero de consultas SQL por endpoint con datos sembrados.
Se ejecuta con pytest-django sobre la BD desechable de pruebas (qa_pg)."""
import json
import os
import statistics
import time

import pytest
from django.db import connection
from django.test.utils import CaptureQueriesContext
from django.urls import reverse
from rest_framework.test import APIClient

from branches.tests.factories import BranchFactory
from equipment.tests.factories import EquipmentFactory
from failures.tests.factories import FailureRecordFactory
from maintenance.tests.factories import MaintenanceRecordFactory
from scheduling.tests.factories import MaintenanceScheduleFactory
from users.tests.factories import AdminFactory, UserFactory

pytestmark = pytest.mark.django_db

N_EQUIPOS = int(os.getenv("BENCH_EQUIPOS", "200"))
N_REQ = 15
OUT = os.getenv("BENCH_OUT", "bench_out.json")

ENDPOINTS = [
    ("Dashboard resumen", "dashboard:summary", {}),
    ("Equipos (lista)", "equipment:equipment-list", {}),
    ("Equipos (busqueda)", "equipment:equipment-list", {"search": "mon"}),
    ("Equipos (orden)", "equipment:equipment-list", {"ordering": "-created_at"}),
    ("Equipos (nombres)", "equipment:equipment-names", {}),
    ("Ordenes de trabajo", "equipment:equipment-work-order-list", {}),
    ("Sedes", "branches:branch-list", {}),
    ("Marcas", "catalog:brand-list", {}),
    ("Modelos", "catalog:equipment-model-list", {}),
    ("Usuarios", "users:user-list", {}),
    ("Fallas", "failures:failure-list", {}),
    ("Mantenimientos", "maintenance:record-list", {}),
    ("Agendamientos", "scheduling:maintenance-list", {}),
    ("Perfil /me", "users:user-me", {}),
]


def _url(name):
    try:
        return reverse(name)
    except Exception:
        return None


def test_bench():
    admin = AdminFactory()
    branches = BranchFactory.create_batch(5)
    for i in range(N_EQUIPOS):
        EquipmentFactory(branch=branches[i % 5], name=f"Monitor {i}")
    UserFactory.create_batch(60)
    eqs = list(__import__("equipment.models", fromlist=["Equipment"]).Equipment.objects.all()[:60])
    for e in eqs:
        for fac in (FailureRecordFactory, MaintenanceRecordFactory, MaintenanceScheduleFactory):
            try:
                fac(equipment=e)
            except Exception:
                pass

    c = APIClient()
    c.force_authenticate(admin)
    rows = []
    for label, name, params in ENDPOINTS:
        url = _url(name)
        if not url:
            rows.append({"endpoint": label, "skip": True})
            continue
        c.get(url, params)  # calentamiento
        times = []
        for _ in range(N_REQ):
            t = time.perf_counter()
            r = c.get(url, params)
            times.append((time.perf_counter() - t) * 1000)
        with CaptureQueriesContext(connection) as q:
            r = c.get(url, params)
        times.sort()
        rows.append({
            "endpoint": label, "status": r.status_code,
            "p50": round(statistics.median(times), 1),
            "p95": round(times[int(len(times) * 0.95) - 1], 1),
            "max": round(times[-1], 1),
            "queries": len(q),
            "bytes": len(r.content),
        })
    # --- A/B del dashboard: implementacion anterior (git HEAD) vs nueva, misma corrida ---
    import importlib.util
    import dashboard.views as nv
    spec = importlib.util.spec_from_file_location("old_dash", os.environ["OLD_DASH"])
    ov = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ov)
    names = ["_failures_kpis", "_scheduling_kpis", "_equipment_distribution", "_failures_distribution"]
    new_fns = {n: getattr(nv, n) for n in names}
    dash = reverse("dashboard:summary")
    ab = {}
    for label, src in (("anterior", {n: getattr(ov, n) for n in names}), ("nueva", new_fns)):
        for n, f in src.items():
            setattr(nv, n, f)
        c.get(dash)
        ts = []
        for _ in range(25):
            t = time.perf_counter()
            c.get(dash)
            ts.append((time.perf_counter() - t) * 1000)
        with CaptureQueriesContext(connection) as q:
            c.get(dash)
        ts.sort()
        ab[label] = {"p50": round(statistics.median(ts), 1), "p95": round(ts[int(len(ts) * 0.95) - 1], 1), "queries": len(q)}
    for n, f in new_fns.items():
        setattr(nv, n, f)
    json.dump({"n_equipos": N_EQUIPOS, "rows": rows, "dashboard_ab": ab}, open(OUT, "w"), indent=1)
    print("DASHBOARD A/B", ab)
    for r in rows:
        print(r)
