from common.typing_meta import FactoryMeta, ModelSerializerMeta


def test_meta_bases_are_plain_object_at_runtime():
    assert ModelSerializerMeta is object
    assert FactoryMeta is object
