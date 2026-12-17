import pytest

from common.permissions.actions import _ALL, CREATE, EDIT, VIEW
from common.permissions.management_roles import MANAGEMENT_ROLES
from common.permissions.matrix_role import ROLE_MATRIX
from users.models.role import UserRole

KNOWN_RESOURCES = {
    "branches",
    "equipment",
    "maintenance",
    "scheduling",
    "failures",
    "work_orders",
}


def test_every_matrix_key_is_a_valid_role():
    assert set(ROLE_MATRIX) <= set(UserRole.values)


def test_every_role_has_a_matrix_entry():
    # Cada rol de UserRole debe tener su fila, aunque sea vacía.
    missing = set(UserRole.values) - set(ROLE_MATRIX)
    assert not missing, f"Roles sin entrada en ROLE_MATRIX: {missing}"


@pytest.mark.parametrize("role", list(ROLE_MATRIX))
def test_matrix_only_uses_known_resources(role):
    unknown = set(ROLE_MATRIX[role]) - KNOWN_RESOURCES
    assert not unknown, f"{role}: recursos desconocidos {unknown}"


@pytest.mark.parametrize("role", list(ROLE_MATRIX))
def test_matrix_only_uses_abstract_actions(role):
    for resource, actions in ROLE_MATRIX[role].items():
        assert actions <= _ALL, f"{role}/{resource}: acciones inválidas {actions - _ALL}"


@pytest.mark.parametrize("role", list(ROLE_MATRIX))
def test_matrix_values_are_frozensets(role):
    for actions in ROLE_MATRIX[role].values():
        assert isinstance(actions, frozenset)


@pytest.mark.parametrize("role", [UserRole.SUPERADMIN, UserRole.ADMIN])
def test_administration_roles_manage_everything_but_maintenance(role):
    matrix = ROLE_MATRIX[role]
    for resource in ("branches", "equipment", "scheduling", "failures", "work_orders"):
        assert matrix.get(resource) == _ALL, f"{role} debería tener todo en {resource}"


@pytest.mark.parametrize("role", [UserRole.SUPERADMIN, UserRole.ADMIN])
def test_administration_roles_only_view_maintenance(role):
    assert ROLE_MATRIX[role]["maintenance"] == frozenset({VIEW})


def test_admin_and_superadmin_cover_same_resources():
    assert set(ROLE_MATRIX[UserRole.ADMIN]) == set(ROLE_MATRIX[UserRole.SUPERADMIN])


def test_ingeniero_permissions():
    matrix = ROLE_MATRIX[UserRole.INGENIERO]
    assert matrix["branches"] == frozenset({VIEW})
    assert matrix["equipment"] == frozenset({VIEW, CREATE})
    assert matrix["scheduling"] == frozenset({VIEW})
    assert matrix["failures"] == frozenset({VIEW, CREATE, EDIT})
    assert matrix["work_orders"] == frozenset({VIEW, CREATE, EDIT})


def test_tecnico_has_no_branches_work_orders_or_maintenance():
    matrix = ROLE_MATRIX[UserRole.TECNICO]
    for resource in ("branches", "work_orders", "maintenance"):
        assert resource not in matrix


def test_usuario_has_no_failures_work_orders_branches_or_maintenance():
    matrix = ROLE_MATRIX[UserRole.USUARIO]
    for resource in ("failures", "work_orders", "branches", "maintenance"):
        assert resource not in matrix
    assert matrix["equipment"] == frozenset({VIEW})
    assert matrix["scheduling"] == frozenset({VIEW, CREATE})


def test_no_role_below_admin_can_delete():
    for role in (UserRole.INGENIERO, UserRole.TECNICO, UserRole.USUARIO):
        for resource, actions in ROLE_MATRIX[role].items():
            assert "delete" not in actions, f"{role}/{resource} no debería poder borrar"


def test_management_roles():
    assert MANAGEMENT_ROLES == {
        UserRole.SUPERADMIN,
        UserRole.ADMIN,
        UserRole.COORDINADOR,
    }
    assert MANAGEMENT_ROLES <= set(UserRole.values)
