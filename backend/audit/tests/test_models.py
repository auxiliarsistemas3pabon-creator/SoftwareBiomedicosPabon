import pytest
from django.contrib.auth import get_user_model

from audit.models import AuditAction, AuditLog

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


def make_log(**overrides):
    data = {
        "action": AuditAction.DELETE,
        "model_label": "users.user",
        "object_id": "1",
        "object_repr": "algo",
    }
    data.update(overrides)
    return AuditLog.objects.create(**data)


# ----------------------------------------------------------- AuditAction


def test_audit_action_values():
    assert AuditAction.CREATE == "create"
    assert AuditAction.UPDATE == "update"
    assert AuditAction.DELETE == "delete"


def test_audit_action_has_exactly_three_choices():
    assert set(AuditAction.values) == {"create", "update", "delete"}


# ------------------------------------------------------------- AuditLog


def test_log_can_be_created_without_actor():
    log = make_log()
    assert log.actor is None
    assert log.pk is not None


def test_created_at_is_set_automatically():
    assert make_log().created_at is not None


def test_changes_defaults_to_empty_dict():
    assert make_log().changes == {}


def test_changes_roundtrips_json():
    changes = {"role": {"from": "tecnico", "to": "admin"}}
    log = make_log(changes=changes)
    log.refresh_from_db()
    assert log.changes == changes


def test_ip_address_is_optional():
    assert make_log().ip_address is None


def test_ip_address_accepts_ipv4_and_ipv6():
    assert make_log(ip_address="10.0.0.5").ip_address == "10.0.0.5"
    assert make_log(ip_address="2001:db8::1").ip_address == "2001:db8::1"


def test_default_ordering_is_newest_first():
    first = make_log(object_id="1")
    second = make_log(object_id="2")
    assert list(AuditLog.objects.all()) == [second, first]


def test_str_includes_action_model_object_and_actor():
    actor = make_user()
    log = make_log(actor=actor, object_id="7")
    text = str(log)
    assert "users.user#7" in text
    assert "Eliminación" in text
    assert "auditor" in text


def test_deleting_actor_keeps_the_log_with_null_actor():
    actor = make_user()
    log = make_log(actor=actor)
    actor.delete()
    log.refresh_from_db()
    assert log.actor is None


def test_actor_reverse_relation_name():
    actor = make_user()
    make_log(actor=actor)
    assert actor.audit_logs.count() == 1


def test_expected_indexes_exist():
    names = {index.name for index in AuditLog._meta.indexes}
    assert {"audit_model_object_idx", "audit_created_at_idx"} <= names


def test_actor_field_has_no_choices():
    # `choices` y `max_length` pertenecen al campo `action`, no al FK `actor`.
    assert AuditLog._meta.get_field("actor").choices is None


def test_action_field_uses_audit_action_choices():
    field = AuditLog._meta.get_field("action")
    assert [value for value, _ in field.choices] == list(AuditAction.values)
