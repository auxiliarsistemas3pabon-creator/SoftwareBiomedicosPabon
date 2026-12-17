import pytest
from django.contrib.auth import get_user_model

from ..models import AuditAction, AuditLog
from ..utils import log_audit_event

pytestmark = pytest.mark.django_db

User = get_user_model()


def make_user(username: str):
    return User.objects.create_user(
        username,
        email=f"{username}@example.com",
        password="testpass123",
        first_name="Nombre",
        last_name="Apellido",
    )


class FakeRequest:
    def __init__(self, ip: str):
        self.META = {"REMOTE_ADDR": ip}


class TestLogAuditEvent:
    def test_creates_record_with_actor_and_ip(self):
        actor = make_user("actor")
        target = make_user("objetivo")

        log = log_audit_event(
            actor, AuditAction.DELETE, target, request=FakeRequest("10.0.0.5")
        )

        assert AuditLog.objects.count() == 1
        assert log.actor_id == actor.id
        assert log.action == AuditAction.DELETE
        assert log.model_label == "users.user"
        assert log.object_id == str(target.id)
        assert log.ip_address == "10.0.0.5"

    def test_anonymous_actor_is_stored_as_null(self):
        target = make_user("objetivo")

        log = log_audit_event(None, AuditAction.UPDATE, target)

        assert log.actor is None

    def test_uses_x_forwarded_for_when_present(self):
        actor = make_user("actor")
        target = make_user("objetivo")
        request = FakeRequest("10.0.0.5")
        request.META["HTTP_X_FORWARDED_FOR"] = "203.0.113.9, 10.0.0.5"

        log = log_audit_event(actor, AuditAction.DELETE, target, request=request)

        assert log.ip_address == "203.0.113.9"
