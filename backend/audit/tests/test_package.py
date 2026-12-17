"""API pública de `audit.utils` y de `audit.models`."""

import importlib

import pytest

import audit.models as models_pkg
import audit.utils as utils_pkg


@pytest.mark.parametrize(
    "module",
    [
        "audit.models.audit_action",
        "audit.models.audit_log",
        "audit.utils.client_ip",
        "audit.utils.log_event",
    ],
)
def test_every_submodule_imports(module):
    importlib.import_module(module)


def test_utils_exposes_log_audit_event_and_audit_action():
    # `common.mixins` importa exactamente estos nombres de `audit.utils`.
    from audit.utils import AuditAction, log_audit_event  # noqa: F401


def test_utils_dunder_all_names_exist():
    names = getattr(utils_pkg, "__all__", [])
    assert names, "audit.utils debe definir __all__"
    assert not [n for n in names if not hasattr(utils_pkg, n)]


def test_models_dunder_all_names_exist():
    assert set(models_pkg.__all__) == {"AuditAction", "AuditLog"}
    assert not [n for n in models_pkg.__all__ if not hasattr(models_pkg, n)]


def test_utils_and_models_share_the_same_audit_action():
    from audit.utils import AuditAction

    assert AuditAction is models_pkg.AuditAction
