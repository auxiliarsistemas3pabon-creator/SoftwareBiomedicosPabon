from types import SimpleNamespace

import pytest
from django.contrib import admin as django_admin

from audit.admin import AuditLogAdmin
from audit.models import AuditAction, AuditLog
from users.tests.factories import AdminFactory

pytestmark = pytest.mark.django_db


class TestAudit:
    def test_str_y_admin_solo_lectura(self):
        log = AuditLog.objects.create(
            actor=AdminFactory(), action=AuditAction.CREATE, model_label="equipment.Equipment", object_id="5",
        )
        assert "equipment.Equipment#5" in str(log)
        ma = AuditLogAdmin(AuditLog, django_admin.site)
        req = SimpleNamespace()
        assert ma.has_add_permission(req) is False
        assert ma.has_change_permission(req) is False
        assert ma.has_delete_permission(req) is False
