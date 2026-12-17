from types import SimpleNamespace

from audit.models import AuditAction
from common.mixins import AuditLogMixin, audit


def test_logs_before_deleting(monkeypatch):
    calls = []

    class Base:
        def perform_destroy(self, instance):
            calls.append(("delete", instance))

    class View(AuditLogMixin, Base):
        request = SimpleNamespace(user="ana")

    def fake_log(actor, action, instance, *, request):
        calls.append(("log", actor, action, instance, request))

    monkeypatch.setattr(audit, "log_audit_event", fake_log)
    view = View()
    view.perform_destroy("objeto")

    assert calls == [
        ("log", "ana", AuditAction.DELETE, "objeto", view.request),
        ("delete", "objeto"),
    ]
