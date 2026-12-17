from rest_framework import serializers


class ResolveFailureSerializer(serializers.Serializer):
    """Body opcional del endpoint POST /failures/{id}/resolve/."""

    resolution_notes = serializers.CharField(required=False, allow_blank=True)
