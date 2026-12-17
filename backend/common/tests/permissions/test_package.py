"""Verifica la API pública del paquete `common.permissions` (su __init__.py)."""

import common.permissions as permissions_pkg


def test_public_names_are_importable():
    from common.permissions import (  # noqa: F401
        MANAGEMENT_ROLES,
        ROLE_MATRIX,
        HasRolePermission,
    )


def test_package_defines_dunder_all_in_lowercase():
    # `__ALL__` (mayúsculas) no hace nada en Python; debe ser `__all__`.
    assert hasattr(permissions_pkg, "__all__")


def test_every_name_in_dunder_all_exists():
    names = getattr(permissions_pkg, "__all__", [])
    missing = [n for n in names if not hasattr(permissions_pkg, n)]
    assert not missing, f"Nombres en __all__ que no existen: {missing}"


def test_dunder_all_entries_are_single_identifiers():
    # Detecta el error de agrupar varios nombres en un solo string.
    for name in getattr(permissions_pkg, "__all__", []):
        assert name.isidentifier(), f"{name!r} no es un identificador válido"


def test_package_reexports_same_objects_as_modules():
    from common.permissions import matrix_role, role_permission

    assert permissions_pkg.ROLE_MATRIX is matrix_role.ROLE_MATRIX
    assert permissions_pkg.HasRolePermission is role_permission.HasRolePermission
