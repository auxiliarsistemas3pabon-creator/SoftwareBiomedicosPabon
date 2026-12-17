"""Verifica la API pública del paquete `common.authentication`."""

import importlib

import pytest

import common.authentication as authentication_pkg


@pytest.mark.parametrize(
    "module",
    [
        "common.authentication.methods",
        "common.authentication.csrf_authentication",
        "common.authentication.cookie_authentication",
    ],
)
def test_every_submodule_imports(module):
    importlib.import_module(module)


def test_public_names_are_importable():
    from common.authentication import (  # noqa: F401
        SAFE_METHODS,
        CookieJWTAuthentication,
        CSRFCheck,
    )


def test_every_name_in_dunder_all_exists():
    missing = [n for n in authentication_pkg.__all__ if not hasattr(authentication_pkg, n)]
    assert not missing


def test_package_reexports_same_objects_as_modules():
    from common.authentication import cookie_authentication, methods

    assert authentication_pkg.CookieJWTAuthentication is cookie_authentication.CookieJWTAuthentication
    assert authentication_pkg.SAFE_METHODS is methods.SAFE_METHODS
