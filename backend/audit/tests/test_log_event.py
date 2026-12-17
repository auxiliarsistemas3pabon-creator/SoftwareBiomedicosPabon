from types import SimpleNamespace

import pytest
from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser

from audit.models import AuditAction, AuditLog
from audit.utils.log_event import log_audit_event

pytestmark = pytest.mark.django_db

User = get_user_model()


def make_user(username="auditor"):
    return User.objects.create_user(
        username,
        email=f"{username}@example.com",
        password="testpass123",
        first_name="Nombre",
        last_name="Apellido",
    )


def make_request(**meta):
    return SimpleNamespace(META=meta)


class FakeInstance:
    """Objeto mínimo con la interfaz que usa `log_audit_event`."""

    def __init__(self, text="objeto", pk=42):
        self.pk = pk
        self._text = text
        self._meta = SimpleNamespace(app_label="fake", model_name="thing")

    def __str__(self):
        return self._text


def test_creates_exactly_one_record():
    log_audit_event(make_user(), AuditAction.DELETE, make_user("otro"))
    assert AuditLog.objects.count() == 1


def test_returns_the_created_record():
    log = log_audit_event(make_user(), AuditAction.DELETE, make_user("otro"))
    assert isinstance(log, AuditLog)
    assert log.pk is not None


def test_stores_actor_action_and_target():
    actor = make_user()
    target = make_user("objetivo")

    log = log_audit_event(actor, AuditAction.UPDATE, target)

    assert log.actor_id == actor.id
    assert log.action == AuditAction.UPDATE
    assert log.model_label == "users.user"
    assert log.object_id == str(target.pk)
    assert log.object_repr == str(target)


@pytest.mark.parametrize(
    "action", [AuditAction.CREATE, AuditAction.UPDATE, AuditAction.DELETE]
)
def test_accepts_every_audit_action(action):
    log = log_audit_event(make_user(), action, make_user("otro"))
    assert log.action == action


def test_none_actor_is_stored_as_null():
    log = log_audit_event(None, AuditAction.UPDATE, make_user())
    assert log.actor is None


def test_anonymous_actor_is_stored_as_null():
    log = log_audit_event(AnonymousUser(), AuditAction.UPDATE, make_user())
    assert log.actor is None


def test_changes_are_stored():
    changes = {"role": {"from": "tecnico", "to": "admin"}}
    log = log_audit_event(make_user(), AuditAction.UPDATE, make_user("otro"), changes=changes)
    log.refresh_from_db()
    assert log.changes == changes


def test_missing_changes_become_empty_dict():
    log = log_audit_event(make_user(), AuditAction.DELETE, make_user("otro"))
    assert log.changes == {}


def test_without_request_ip_is_null():
    log = log_audit_event(make_user(), AuditAction.DELETE, make_user("otro"))
    assert log.ip_address is None


def test_ip_comes_from_remote_addr():
    log = log_audit_event(
        make_user(),
        AuditAction.DELETE,
        make_user("otro"),
        request=make_request(REMOTE_ADDR="10.0.0.5"),
    )
    assert log.ip_address == "10.0.0.5"


def test_ip_prefers_x_forwarded_for():
    request = make_request(
        REMOTE_ADDR="10.0.0.5", HTTP_X_FORWARDED_FOR="203.0.113.9, 10.0.0.5"
    )
    log = log_audit_event(
        make_user(), AuditAction.DELETE, make_user("otro"), request=request
    )
    assert log.ip_address == "203.0.113.9"


def test_object_repr_is_truncated_to_255_chars():
    log = log_audit_event(
        make_user(), AuditAction.DELETE, FakeInstance(text="x" * 400)
    )
    assert len(log.object_repr) == 255


def test_model_label_uses_app_label_and_model_name():
    log = log_audit_event(make_user(), AuditAction.DELETE, FakeInstance())
    assert log.model_label == "fake.thing"
    assert log.object_id == "42"


def test_state_before_delete_is_preserved():
    # Django limpia `pk` tras delete(): se debe registrar antes.
    actor = make_user()
    target = make_user("borrable")
    original_pk = target.pk

    log_audit_event(actor, AuditAction.DELETE, target)
    target.delete()

    log = AuditLog.objects.get()
    assert log.object_id == str(original_pk)


def test_actor_deletion_keeps_the_audit_trail():
    actor = make_user()
    log_audit_event(actor, AuditAction.DELETE, make_user("otro"))
    actor.delete()
    assert AuditLog.objects.count() == 1
    assert AuditLog.objects.get().actor is None
