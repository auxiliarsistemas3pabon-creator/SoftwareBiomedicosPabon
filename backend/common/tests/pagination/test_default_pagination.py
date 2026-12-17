import pytest
from rest_framework.request import Request
from rest_framework.test import APIRequestFactory

from common.pagination import DefaultPagination


def paginate(query="", total=500):
    request = Request(APIRequestFactory().get(f"/api/x/{query}"))
    paginator = DefaultPagination()
    return paginator.paginate_queryset(list(range(total)), request)


def test_uses_global_page_size_by_default(settings):
    assert len(paginate()) == settings.REST_FRAMEWORK["PAGE_SIZE"]


@pytest.mark.parametrize(("query", "expected"), [("?page_size=5", 5), ("?page_size=200", 200)])
def test_client_can_choose_page_size(query, expected):
    assert len(paginate(query)) == expected


def test_page_size_is_capped():
    assert len(paginate("?page_size=10000")) == 200


def test_second_page():
    assert paginate("?page=2&page_size=5") == [5, 6, 7, 8, 9]
