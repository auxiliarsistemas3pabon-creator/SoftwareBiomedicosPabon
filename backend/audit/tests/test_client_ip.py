from types import SimpleNamespace

import pytest

from audit.utils.client_ip import client_ip


def make_request(**meta):
    return SimpleNamespace(META=meta)


def test_none_request_returns_none():
    assert client_ip(None) is None


def test_uses_remote_addr_when_no_forwarded_header():
    assert client_ip(make_request(REMOTE_ADDR="10.0.0.5")) == "10.0.0.5"


def test_uses_forwarded_header_when_present():
    request = make_request(HTTP_X_FORWARDED_FOR="203.0.113.9", REMOTE_ADDR="10.0.0.5")
    assert client_ip(request) == "203.0.113.9"


def test_takes_first_ip_of_forwarded_chain():
    request = make_request(
        HTTP_X_FORWARDED_FOR="203.0.113.9, 10.0.0.5, 10.0.0.6",
        REMOTE_ADDR="10.0.0.1",
    )
    assert client_ip(request) == "203.0.113.9"


@pytest.mark.parametrize("raw", ["  203.0.113.9  ", " 203.0.113.9 , 10.0.0.5"])
def test_forwarded_ip_is_stripped(raw):
    assert client_ip(make_request(HTTP_X_FORWARDED_FOR=raw)) == "203.0.113.9"


def test_empty_forwarded_header_falls_back_to_remote_addr():
    request = make_request(HTTP_X_FORWARDED_FOR="", REMOTE_ADDR="10.0.0.5")
    assert client_ip(request) == "10.0.0.5"


def test_no_ip_information_returns_none():
    assert client_ip(make_request()) is None


def test_ipv6_is_supported():
    assert client_ip(make_request(REMOTE_ADDR="2001:db8::1")) == "2001:db8::1"
