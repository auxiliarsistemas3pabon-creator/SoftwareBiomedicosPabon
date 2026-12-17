from types import SimpleNamespace

import pytest

from common.permissions.role_permission import HasRolePermission, role_can
from users.models.role import UserRole


def make_user(role=UserRole.TECNICO, authenticated=True):
    return SimpleNamespace(is_authenticated=authenticated, role=role)


def make_request(user, method="GET"):
    return SimpleNamespace(user=user, method=method)


def make_view(resource="equipment", action="list", readonly_actions=None):
    view = SimpleNamespace(permission_resource=resource, action=action)
    if readonly_actions is not None:
        view.readonly_actions = readonly_actions
    return view


def check(user, view, method="GET"):
    return HasRolePermission().has_permission(make_request(user, method), view)


# ---------------------------------------------------------------- role_can


def test_role_can_allows_listed_action():
    assert role_can(UserRole.TECNICO, "equipment", "view") is True


def test_role_can_denies_unlisted_action():
    assert role_can(UserRole.TECNICO, "equipment", "delete") is False


def test_role_can_denies_unknown_resource():
    assert role_can(UserRole.SUPERADMIN, "inventado", "view") is False


def test_role_can_denies_unknown_role():
    assert role_can("hacker", "equipment", "view") is False


def test_role_can_denies_none_role():
    assert role_can(None, "equipment", "view") is False


def test_role_can_denies_empty_role():
    assert role_can("", "equipment", "view") is False


def test_role_can_denies_resource_missing_for_role():
    assert role_can(UserRole.USUARIO, "failures", "view") is False


# ------------------------------------------------------ autenticación


def test_denies_unauthenticated_user():
    assert check(make_user(authenticated=False), make_view()) is False


def test_denies_missing_user():
    request = SimpleNamespace(user=None, method="GET")
    assert HasRolePermission().has_permission(request, make_view()) is False


# ------------------------------------------------- recurso no declarado


def test_view_without_permission_resource_is_not_restricted():
    view = SimpleNamespace(action="list")
    assert check(make_user(), view) is True


def test_view_with_none_permission_resource_is_not_restricted():
    assert check(make_user(), make_view(resource=None)) is True


def test_unauthenticated_is_denied_even_without_resource():
    view = SimpleNamespace(action="list")
    assert check(make_user(authenticated=False), view) is False


# ------------------------------------------------- acciones estándar DRF


@pytest.mark.parametrize(
    ("role", "action", "expected"),
    [
        (UserRole.SUPERADMIN, "list", True),
        (UserRole.SUPERADMIN, "retrieve", True),
        (UserRole.SUPERADMIN, "create", True),
        (UserRole.SUPERADMIN, "update", True),
        (UserRole.SUPERADMIN, "partial_update", True),
        (UserRole.SUPERADMIN, "destroy", True),
        (UserRole.TECNICO, "list", True),
        (UserRole.TECNICO, "retrieve", True),
        (UserRole.TECNICO, "create", False),
        (UserRole.TECNICO, "update", False),
        (UserRole.TECNICO, "partial_update", False),
        (UserRole.TECNICO, "destroy", False),
    ],
)
def test_standard_actions_on_equipment(role, action, expected):
    assert check(make_user(role), make_view("equipment", action)) is expected


def test_ingeniero_can_create_failures_but_not_delete():
    user = make_user(UserRole.INGENIERO)
    assert check(user, make_view("failures", "create")) is True
    assert check(user, make_view("failures", "destroy")) is False


def test_role_without_resource_is_denied_on_every_action():
    user = make_user(UserRole.USUARIO)
    for action in ("list", "retrieve", "create", "update", "partial_update", "destroy"):
        assert check(user, make_view("failures", action)) is False


# --------------------------------------------- @action personalizadas


@pytest.mark.parametrize("method", ["GET", "HEAD", "OPTIONS"])
def test_custom_safe_action_counts_as_view(method):
    view = make_view("equipment", "hoja_de_vida")
    assert check(make_user(UserRole.TECNICO), view, method) is True


@pytest.mark.parametrize("method", ["POST", "PUT", "PATCH", "DELETE"])
def test_custom_mutating_action_counts_as_edit(method):
    view = make_view("equipment", "dar_de_baja")
    assert check(make_user(UserRole.TECNICO), view, method) is False
    assert check(make_user(UserRole.SUPERADMIN), view, method) is True


def test_readonly_actions_force_view_even_when_method_mutates():
    view = make_view("equipment", "buscar", readonly_actions=("buscar",))
    assert check(make_user(UserRole.TECNICO), view, "POST") is True


def test_readonly_actions_do_not_affect_other_actions():
    view = make_view("equipment", "otra", readonly_actions=("buscar",))
    assert check(make_user(UserRole.TECNICO), view, "POST") is False


def test_missing_action_with_safe_method_counts_as_view():
    # OPTIONS/metadata: DRF puede dejar view.action en None.
    view = make_view("equipment", None)
    assert check(make_user(UserRole.TECNICO), view, "OPTIONS") is True


def test_missing_action_with_mutating_method_counts_as_edit():
    view = make_view("equipment", None)
    assert check(make_user(UserRole.TECNICO), view, "POST") is False


def test_non_string_action_is_treated_as_missing():
    view = make_view("equipment", 123)
    assert check(make_user(UserRole.TECNICO), view, "GET") is True
    assert check(make_user(UserRole.TECNICO), view, "POST") is False


# ----------------------------------------------------------- casos raros


def test_user_without_role_attribute_is_denied():
    user = SimpleNamespace(is_authenticated=True)
    assert check(user, make_view("equipment", "list")) is False


def test_unknown_role_is_denied():
    assert check(make_user("hacker"), make_view("equipment", "list")) is False


def test_message_is_defined():
    assert str(HasRolePermission.message)
