from rest_framework.request import Request
from rest_framework.test import APIRequestFactory

from common.filters import StableOrderingFilter
from equipment.models import Equipment


class _View:
    ordering_fields = ("name",)
    ordering = ("name",)


def _order_by(query_string):
    request = Request(APIRequestFactory().get(f"/{query_string}"))
    queryset = StableOrderingFilter().filter_queryset(request, Equipment.objects.all(), _View())
    return tuple(queryset.query.order_by)


def test_requested_ordering_gets_pk_tiebreaker():
    assert _order_by("?ordering=name") == ("name", "pk")


def test_default_ordering_gets_pk_tiebreaker():
    assert _order_by("") == ("name", "pk")
